import { NgModule } from '@angular/core';
import { SharedBaseModule } from './shared-base.module';
import { SharedComponentsModule } from './shared-components.module';
import { SharedVendorModule } from './shared-vendor.module';

@NgModule({
  imports: [SharedBaseModule, SharedComponentsModule, SharedVendorModule],
  exports: [SharedBaseModule, SharedComponentsModule, SharedVendorModule]
})
export class SharedModule {}
