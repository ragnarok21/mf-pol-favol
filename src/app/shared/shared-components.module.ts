import { NgModule } from '@angular/core';
import { ExampleComponent } from './components/example/example.component';
import { SharedBaseModule } from './shared-base.module';

@NgModule({
  declarations: [ExampleComponent],
  imports: [SharedBaseModule],
  exports: [ExampleComponent]
})
export class SharedComponentsModule {}
