import { Component } from '@angular/core';
import { BchModalService } from '@bch/ui-kit';
import { MinervaExampleModalComponent } from './components/minerva-example-modal/minerva-example-modal.component';

@Component({
  selector: 'fenix-mf-pol-favol-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  isLoading = false;
  actionCount = 0;

  constructor(private readonly modalService: BchModalService) {}

  simulateAction(): void {
    this.isLoading = true;
    this.actionCount += 1;

    setTimeout(() => {
      this.isLoading = false;
    }, 900);
  }

  openModal(): void {
    this.modalService.openCommonModal(MinervaExampleModalComponent, {
      title: 'Demo Minerva',
      primaryBtn: { text: 'Aceptar' },
      disableClose: true,
      panelClass: ['modal-minerva-demo']
    });
  }
}
