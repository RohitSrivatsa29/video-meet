// VideoMeet Application - Improved Multi-User Support
// Main application logic for video conferencing

class VideoMeetApp {
    constructor() {
        // State
        this.localStream = null;
        this.peerConnections = {};
        this.currentMeetingCode = null;
        this.currentUserId = this.generateUserId();
        this.isHost = false;
        this.isMicEnabled = true;
        this.isCameraEnabled = true;

        // Firestore listeners
        this.signalingUnsubscribe = null;
        this.meetingUnsubscribe = null;

        // WebRTC Configuration with multiple STUN servers
        this.configuration = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' },
                { urls: 'stun:stun2.l.google.com:19302' },
                { urls: 'stun:stun3.l.google.com:19302' },
                { urls: 'stun:stun4.l.google.com:19302' }
            ],
            iceCandidatePoolSize: 10
        };

        // DOM Elements
        this.elements = {
            welcomeScreen: document.getElementById('welcomeScreen'),
            meetingScreen: document.getElementById('meetingScreen'),
            createMeetingBtn: document.getElementById('createMeetingBtn'),
            joinMeetingBtn: document.getElementById('joinMeetingBtn'),
            meetingCodeInput: document.getElementById('meetingCodeInput'),
            currentMeetingCode: document.getElementById('currentMeetingCode'),
            copyCodeBtn: document.getElementById('copyCodeBtn'),
            localVideo: document.getElementById('localVideo'),
            videoGrid: document.getElementById('videoGrid'),
            toggleMicBtn: document.getElementById('toggleMicBtn'),
            toggleCameraBtn: document.getElementById('toggleCameraBtn'),
            leaveMeetingBtn: document.getElementById('leaveMeetingBtn'),
            participantCount: document.getElementById('participantCount'),
            joinError: document.getElementById('joinError'),
            loadingOverlay: document.getElementById('loadingOverlay'),
            loadingText: document.getElementById('loadingText'),
            toastContainer: document.getElementById('toastContainer')
        };

        this.init();
    }

    init() {
        // Event Listeners
        this.elements.createMeetingBtn.addEventListener('click', () => this.createMeeting());
        this.elements.joinMeetingBtn.addEventListener('click', () => this.joinMeeting());
        this.elements.meetingCodeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinMeeting();
        });
        this.elements.meetingCodeInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase();
            this.elements.joinError.textContent = '';
        });
        this.elements.copyCodeBtn.addEventListener('click', () => this.copyMeetingCode());
        this.elements.toggleMicBtn.addEventListener('click', () => this.toggleMicrophone());
        this.elements.toggleCameraBtn.addEventListener('click', () => this.toggleCamera());
        this.elements.leaveMeetingBtn.addEventListener('click', () => this.leaveMeeting());

        // Cleanup on page unload
        window.addEventListener('beforeunload', () => this.cleanup());

        console.log('VideoMeet initialized with User ID:', this.currentUserId);
    }

    // Generate unique meeting code
    generateMeetingCode() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = '';
        for (let i = 0; i < 8; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }

    // Generate unique user ID
    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Show loading overlay
    showLoading(message = 'Connecting...') {
        this.elements.loadingText.textContent = message;
        this.elements.loadingOverlay.classList.add('active');
    }

    // Hide loading overlay
    hideLoading() {
        this.elements.loadingOverlay.classList.remove('active');
    }

    // Show toast notification
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icons = {
            success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>',
            error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
            info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type]}</div>
            <div class="toast-message">${message}</div>
        `;

        this.elements.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Get user media (camera and microphone)
    async getUserMedia() {
        try {
            this.localStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                },
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

            this.elements.localVideo.srcObject = this.localStream;
            console.log('Local stream acquired:', this.localStream.getTracks());
            return true;
        } catch (error) {
            console.error('Error accessing media devices:', error);
            this.showToast('Unable to access camera or microphone. Please check permissions.', 'error');
            return false;
        }
    }

    // Create new meeting
    async createMeeting() {
        this.showLoading('Creating meeting...');

        // Get user media first
        const mediaAccess = await this.getUserMedia();
        if (!mediaAccess) {
            this.hideLoading();
            return;
        }

        // Generate unique meeting code
        this.currentMeetingCode = this.generateMeetingCode();
        this.isHost = true;

        try {
            // Create meeting room in Firestore
            await db.collection('meetings').doc(this.currentMeetingCode).set({
                code: this.currentMeetingCode,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                hostId: this.currentUserId,
                participants: [this.currentUserId]
            });

            console.log('Meeting created:', this.currentMeetingCode);

            // Start listening for new participants
            this.listenForParticipants();

            // Switch to meeting screen
            this.switchToMeetingScreen();
            this.hideLoading();

            this.showToast('Meeting created successfully!', 'success');
        } catch (error) {
            console.error('Error creating meeting:', error);
            this.showToast('Failed to create meeting. Please try again.', 'error');
            this.hideLoading();
        }
    }

    // Join existing meeting
    async joinMeeting() {
        const code = this.elements.meetingCodeInput.value.trim().toUpperCase();

        if (!code) {
            this.elements.joinError.textContent = 'Please enter a meeting code';
            return;
        }

        if (code.length !== 8) {
            this.elements.joinError.textContent = 'Meeting code must be 8 characters';
            return;
        }

        this.showLoading('Joining meeting...');

        try {
            // Check if meeting exists
            const meetingDoc = await db.collection('meetings').doc(code).get();

            if (!meetingDoc.exists) {
                this.elements.joinError.textContent = 'Meeting not found. Please check the code.';
                this.hideLoading();
                return;
            }

            // Get user media
            const mediaAccess = await this.getUserMedia();
            if (!mediaAccess) {
                this.hideLoading();
                return;
            }

            this.currentMeetingCode = code;
            this.isHost = false;

            // Add self as participant
            await db.collection('meetings').doc(code).update({
                participants: firebase.firestore.FieldValue.arrayUnion(this.currentUserId)
            });

            console.log('Joined meeting:', code, 'as', this.currentUserId);

            // Start listening for other participants and signaling
            this.listenForParticipants();

            // Switch to meeting screen
            this.switchToMeetingScreen();
            this.hideLoading();

            this.showToast('Joined meeting successfully!', 'success');
        } catch (error) {
            console.error('Error joining meeting:', error);
            this.showToast('Failed to join meeting. Please try again.', 'error');
            this.hideLoading();
        }
    }

    // Switch to meeting screen
    switchToMeetingScreen() {
        this.elements.welcomeScreen.classList.remove('active');
        this.elements.meetingScreen.classList.add('active');
        this.elements.currentMeetingCode.textContent = this.currentMeetingCode;
        this.updateParticipantCount();
    }

    // Switch to welcome screen
    switchToWelcomeScreen() {
        this.elements.meetingScreen.classList.remove('active');
        this.elements.welcomeScreen.classList.add('active');
        this.elements.meetingCodeInput.value = '';
    }

    // Listen for participants and signaling
    listenForParticipants() {
        // Listen for participant changes
        this.meetingUnsubscribe = db.collection('meetings')
            .doc(this.currentMeetingCode)
            .onSnapshot(async (doc) => {
                if (!doc.exists) return;

                const data = doc.data();
                const participants = data.participants || [];

                console.log('Participants updated:', participants);
                this.updateParticipantCount(participants.length);

                // Create connections to all other participants
                for (const participantId of participants) {
                    if (participantId !== this.currentUserId && !this.peerConnections[participantId]) {
                        console.log('Creating connection to:', participantId);
                        await this.createPeerConnection(participantId);
                    }
                }

                // Remove connections for participants who left
                for (const existingId in this.peerConnections) {
                    if (!participants.includes(existingId)) {
                        console.log('Participant left:', existingId);
                        this.handleParticipantLeft(existingId);
                    }
                }
            });

        // Listen for signaling messages
        this.signalingUnsubscribe = db.collection('meetings')
            .doc(this.currentMeetingCode)
            .collection('signaling')
            .where('to', '==', this.currentUserId)
            .onSnapshot((snapshot) => {
                snapshot.docChanges().forEach(async (change) => {
                    if (change.type === 'added') {
                        const data = change.doc.data();
                        const signalId = change.doc.id;

                        console.log('Received signal:', data.type, 'from', data.from);

                        if (data.type === 'offer') {
                            await this.handleOffer(data, signalId);
                        } else if (data.type === 'answer') {
                            await this.handleAnswer(data, signalId);
                        } else if (data.type === 'candidate') {
                            await this.handleCandidate(data, signalId);
                        }
                    }
                });
            });
    }

    // Create peer connection
    async createPeerConnection(participantId) {
        console.log('Creating peer connection for:', participantId);

        const peerConnection = new RTCPeerConnection(this.configuration);
        this.peerConnections[participantId] = peerConnection;

        // Add local stream tracks
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => {
                console.log('Adding local track:', track.kind);
                peerConnection.addTrack(track, this.localStream);
            });
        }

        // Handle incoming tracks
        peerConnection.ontrack = (event) => {
            console.log('Received remote track:', event.track.kind, 'from', participantId);
            this.handleRemoteTrack(event, participantId);
        };

        // Handle ICE candidates
        peerConnection.onicecandidate = async (event) => {
            if (event.candidate) {
                console.log('Sending ICE candidate to:', participantId);
                await this.sendIceCandidate(event.candidate, participantId);
            }
        };

        // Handle connection state changes
        peerConnection.onconnectionstatechange = () => {
            console.log('Connection state with', participantId, ':', peerConnection.connectionState);

            if (peerConnection.connectionState === 'connected') {
                this.showToast('Connected to participant', 'success');
            }

            if (peerConnection.connectionState === 'disconnected' ||
                peerConnection.connectionState === 'failed' ||
                peerConnection.connectionState === 'closed') {
                this.handleParticipantLeft(participantId);
            }
        };

        // Handle ICE connection state
        peerConnection.oniceconnectionstatechange = () => {
            console.log('ICE state with', participantId, ':', peerConnection.iceConnectionState);
        };

        // Create and send offer (initiator creates offer)
        // The participant who joined later should create the offer
        const shouldCreateOffer = this.currentUserId > participantId;

        if (shouldCreateOffer) {
            console.log('Creating offer for:', participantId);
            const offer = await peerConnection.createOffer({
                offerToReceiveAudio: true,
                offerToReceiveVideo: true
            });
            await peerConnection.setLocalDescription(offer);

            await db.collection('meetings')
                .doc(this.currentMeetingCode)
                .collection('signaling')
                .add({
                    type: 'offer',
                    offer: {
                        type: offer.type,
                        sdp: offer.sdp
                    },
                    from: this.currentUserId,
                    to: participantId,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });

            console.log('Offer sent to:', participantId);
        }
    }

    // Handle incoming offer
    async handleOffer(data, signalId) {
        console.log('Handling offer from:', data.from);

        // Create peer connection if it doesn't exist
        if (!this.peerConnections[data.from]) {
            const peerConnection = new RTCPeerConnection(this.configuration);
            this.peerConnections[data.from] = peerConnection;

            // Add local stream tracks
            if (this.localStream) {
                this.localStream.getTracks().forEach(track => {
                    peerConnection.addTrack(track, this.localStream);
                });
            }

            // Handle incoming tracks
            peerConnection.ontrack = (event) => {
                console.log('Received remote track from offer:', event.track.kind);
                this.handleRemoteTrack(event, data.from);
            };

            // Handle ICE candidates
            peerConnection.onicecandidate = async (event) => {
                if (event.candidate) {
                    await this.sendIceCandidate(event.candidate, data.from);
                }
            };

            // Handle connection state
            peerConnection.onconnectionstatechange = () => {
                console.log('Connection state:', peerConnection.connectionState);
                if (peerConnection.connectionState === 'connected') {
                    this.showToast('Connected to participant', 'success');
                }
            };
        }

        const peerConnection = this.peerConnections[data.from];

        // Set remote description
        await peerConnection.setRemoteDescription(new RTCSessionDescription(data.offer));
        console.log('Remote description set from offer');

        // Create answer
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        console.log('Answer created');

        // Send answer
        await db.collection('meetings')
            .doc(this.currentMeetingCode)
            .collection('signaling')
            .add({
                type: 'answer',
                answer: {
                    type: answer.type,
                    sdp: answer.sdp
                },
                from: this.currentUserId,
                to: data.from,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });

        console.log('Answer sent to:', data.from);

        // Delete the processed signal
        await db.collection('meetings')
            .doc(this.currentMeetingCode)
            .collection('signaling')
            .doc(signalId)
            .delete();
    }

    // Handle incoming answer
    async handleAnswer(data, signalId) {
        console.log('Handling answer from:', data.from);

        const peerConnection = this.peerConnections[data.from];
        if (peerConnection && data.answer) {
            await peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
            console.log('Remote description set from answer');

            // Delete the processed signal
            await db.collection('meetings')
                .doc(this.currentMeetingCode)
                .collection('signaling')
                .doc(signalId)
                .delete();
        }
    }

    // Send ICE candidate
    async sendIceCandidate(candidate, targetId) {
        try {
            await db.collection('meetings')
                .doc(this.currentMeetingCode)
                .collection('signaling')
                .add({
                    type: 'candidate',
                    candidate: {
                        candidate: candidate.candidate,
                        sdpMLineIndex: candidate.sdpMLineIndex,
                        sdpMid: candidate.sdpMid
                    },
                    from: this.currentUserId,
                    to: targetId,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
        } catch (error) {
            console.error('Error sending ICE candidate:', error);
        }
    }

    // Handle ICE candidate
    async handleCandidate(data, signalId) {
        const peerConnection = this.peerConnections[data.from];
        if (peerConnection && data.candidate) {
            try {
                await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
                console.log('ICE candidate added from:', data.from);

                // Delete the processed signal
                await db.collection('meetings')
                    .doc(this.currentMeetingCode)
                    .collection('signaling')
                    .doc(signalId)
                    .delete();
            } catch (error) {
                console.error('Error adding ICE candidate:', error);
            }
        }
    }

    // Handle remote track
    handleRemoteTrack(event, participantId) {
        console.log('Setting up remote video for:', participantId);

        // Check if video container already exists
        let videoContainer = document.getElementById(`remote-${participantId}`);

        if (!videoContainer) {
            // Create new video container
            videoContainer = document.createElement('div');
            videoContainer.className = 'video-container';
            videoContainer.id = `remote-${participantId}`;

            const video = document.createElement('video');
            video.autoplay = true;
            video.playsInline = true;
            video.id = `video-${participantId}`;

            const overlay = document.createElement('div');
            overlay.className = 'video-overlay';
            overlay.innerHTML = `
                <span class="participant-name">Participant</span>
                <div class="video-status">
                    <span class="mic-status"></span>
                </div>
            `;

            videoContainer.appendChild(video);
            videoContainer.appendChild(overlay);
            this.elements.videoGrid.appendChild(videoContainer);
        }

        // Set stream to video element
        const video = document.getElementById(`video-${participantId}`);
        if (video && event.streams[0]) {
            video.srcObject = event.streams[0];
            console.log('Remote video stream set for:', participantId);
            this.showToast('Participant video connected!', 'info');
        }
    }

    // Handle participant leaving
    handleParticipantLeft(participantId) {
        console.log('Cleaning up participant:', participantId);

        const videoContainer = document.getElementById(`remote-${participantId}`);
        if (videoContainer) {
            videoContainer.remove();
        }

        if (this.peerConnections[participantId]) {
            this.peerConnections[participantId].close();
            delete this.peerConnections[participantId];
        }

        this.showToast('A participant left the meeting', 'info');
    }

    // Update participant count
    updateParticipantCount(count = null) {
        if (count === null) {
            count = Object.keys(this.peerConnections).length + 1;
        }
        this.elements.participantCount.textContent = count;
    }

    // Copy meeting code to clipboard
    async copyMeetingCode() {
        try {
            await navigator.clipboard.writeText(this.currentMeetingCode);
            this.showToast('Meeting code copied to clipboard!', 'success');
        } catch (error) {
            console.error('Error copying to clipboard:', error);
            // Fallback for mobile
            const textArea = document.createElement('textarea');
            textArea.value = this.currentMeetingCode;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('Meeting code copied!', 'success');
        }
    }

    // Toggle microphone
    toggleMicrophone() {
        if (this.localStream) {
            const audioTrack = this.localStream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                this.isMicEnabled = audioTrack.enabled;

                this.elements.toggleMicBtn.classList.toggle('active', this.isMicEnabled);

                const micStatus = document.getElementById('localMicStatus');
                if (micStatus) {
                    micStatus.classList.toggle('muted', !this.isMicEnabled);
                }

                this.showToast(
                    this.isMicEnabled ? 'Microphone enabled' : 'Microphone muted',
                    'info'
                );
            }
        }
    }

    // Toggle camera
    toggleCamera() {
        if (this.localStream) {
            const videoTrack = this.localStream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                this.isCameraEnabled = videoTrack.enabled;

                this.elements.toggleCameraBtn.classList.toggle('active', this.isCameraEnabled);

                this.showToast(
                    this.isCameraEnabled ? 'Camera enabled' : 'Camera disabled',
                    'info'
                );
            }
        }
    }

    // Leave meeting
    async leaveMeeting() {
        const confirmed = confirm('Are you sure you want to leave the meeting?');
        if (!confirmed) return;

        await this.cleanup();
        this.switchToWelcomeScreen();
        this.showToast('You left the meeting', 'info');
    }

    // Cleanup resources
    async cleanup() {
        console.log('Cleaning up resources...');

        // Unsubscribe from listeners
        if (this.signalingUnsubscribe) {
            this.signalingUnsubscribe();
            this.signalingUnsubscribe = null;
        }

        if (this.meetingUnsubscribe) {
            this.meetingUnsubscribe();
            this.meetingUnsubscribe = null;
        }

        // Stop local stream
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => {
                track.stop();
                console.log('Stopped track:', track.kind);
            });
            this.localStream = null;
        }

        // Close all peer connections
        Object.values(this.peerConnections).forEach(pc => pc.close());
        this.peerConnections = {};

        // Remove remote video containers
        const remoteVideos = document.querySelectorAll('.video-container:not(.local-video)');
        remoteVideos.forEach(video => video.remove());

        // Remove self from participants
        if (this.currentMeetingCode && this.currentUserId) {
            try {
                await db.collection('meetings')
                    .doc(this.currentMeetingCode)
                    .update({
                        participants: firebase.firestore.FieldValue.arrayRemove(this.currentUserId)
                    });
            } catch (error) {
                console.error('Error removing from participants:', error);
            }
        }

        // Delete meeting if host and no other participants
        if (this.isHost && this.currentMeetingCode) {
            try {
                const meetingDoc = await db.collection('meetings').doc(this.currentMeetingCode).get();
                if (meetingDoc.exists) {
                    const participants = meetingDoc.data().participants || [];
                    if (participants.length <= 1) {
                        // Delete all signaling documents first
                        const signals = await db.collection('meetings')
                            .doc(this.currentMeetingCode)
                            .collection('signaling')
                            .get();

                        const batch = db.batch();
                        signals.forEach(doc => batch.delete(doc.ref));
                        await batch.commit();

                        // Delete meeting
                        await db.collection('meetings').doc(this.currentMeetingCode).delete();
                        console.log('Meeting deleted');
                    }
                }
            } catch (error) {
                console.error('Error deleting meeting:', error);
            }
        }

        // Reset state
        this.currentMeetingCode = null;
        this.isHost = false;
        this.isMicEnabled = true;
        this.isCameraEnabled = true;
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new VideoMeetApp();
    console.log('VideoMeet app initialized');
});