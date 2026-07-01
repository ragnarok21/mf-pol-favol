import { NgModule } from '@angular/core';
import { UiKitModule } from '@bch/ui-kit';
import { SelectorProductosModule } from '@fenix/selector-productos';
import { SharedPipesModule } from '@fenix/shared';

@NgModule({
  imports: [UiKitModule, SelectorProductosModule, SharedPipesModule],
  exports: [UiKitModule, SelectorProductosModule, SharedPipesModule]
})
export class SharedVendorModule {}
