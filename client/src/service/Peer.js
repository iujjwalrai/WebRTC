class PeerService {
  constructor() {
    if (!this.peer) {
      this.peer = new RTCPeerConnection({
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },

          // ✅ ADD TURN (THIS FIXES YOUR ISSUE)
          {
            urls: "turn:openrelay.metered.ca:80",
            username: "openrelayproject",
            credential: "openrelayproject"
          },
          {
            urls: "turn:openrelay.metered.ca:443",
            username: "openrelayproject",
            credential: "openrelayproject"
          }
        ]
      });
    }
  }

  async getOffer(){
    if(this.peer){
        const offer = await this.peer.createOffer();
        await this.peer.setLocalDescription(offer);
        return offer;
    }
  }


  async getAnswer(offer){
    if(this.peer){
        await this.peer.setRemoteDescription(offer);
        const ans = await this.peer.createAnswer();
        await this.peer.setLocalDescription(ans);
        return ans;
    }
  }

  async setRemoteDescription(answer){
    if(this.peer){
        await this.peer.setRemoteDescription(answer);
    }
  }
}


export default new PeerService();