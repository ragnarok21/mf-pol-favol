import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { FeatureBaseRoutingModule } from './mf-pol-favol-routing.module';
import { HomeComponent } from './pages/home/home.component';
import { SharedModule } from '../shared/shared.module';
import { MinervaExampleModalComponent } from './pages/home/components/minerva-example-modal/minerva-example-modal.component';

@NgModule({
  declarations: [HomeComponent, MinervaExampleModalComponent],
  imports: [SharedModule, FeatureBaseRoutingModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class FeatureBaseModule {}
