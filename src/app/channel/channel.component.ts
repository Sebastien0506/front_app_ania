import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ChannelServiceService, Message } from './channel-service.service';
import { NgFor, DatePipe, NgIf } from '@angular/common';

@Component({
  selector: 'app-channel',
  standalone: true,
  imports: [NgFor, DatePipe, NgIf],
  templateUrl: './channel.component.html',
  styleUrl: './channel.component.css'
})
export class ChannelComponent implements OnInit {

  messages: Message[] = [];
  channelId!: string;
  // private socket!: WebSocket;
  isLoaded = false;

  constructor(
    private channelService: ChannelServiceService,
    private route: ActivatedRoute
  ) {}

  loadMessage() {
    this.channelService.getMessage(this.channelId).subscribe(data => {
      this.messages = data;
      this.isLoaded = true;
      console.log("Messages chargés :", this.messages.length);
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get("id");

      if(!id) return;

      this.channelId = id;

      //1) On charge ce qu'il y a déjà en db
      this.loadMessage();

      //2) On déclenche le sync historique UNE fois
      this.channelService.syncChannel(this.channelId).subscribe();

      //3) WebSocket temps réel
      const socket = new WebSocket(
        `ws://localhost:8000/ws/channel/${this.channelId}/`
      );
      socket.onmessage = (event) => {
        const message = JSON.parse(event.data);
        this.messages.push(message);
      };
    });
    
    
  }

  // ngOnDestroy(): void {
  //   if (this.socket) {
  //     this.socket.close();
  //   }
  // }
}
