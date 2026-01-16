
import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GeminiService, TutorialResponse } from './services/gemini.service';
import { SafeHtmlPipe } from './pipes/safe-html.pipe';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SafeHtmlPipe],
  templateUrl: './app.component.html',
})
export class AppComponent {
  private fb = inject(FormBuilder);
  private geminiService = inject(GeminiService);

  tutorialForm: FormGroup;
  isLoading = signal<boolean>(false);
  tutorial = signal<TutorialResponse | null>(null);
  error = signal<string | null>(null);

  // Suggestions to help the user get started
  functionSuggestions = ['VLOOKUP', 'SUMIF', 'PIVOT TABLE', 'IF', 'INDEX MATCH', 'XLOOKUP'];
  areaSuggestions = ['Marketing', 'Finance', 'Human Resources', 'Sales', 'Logistics', 'Education'];

  constructor() {
    this.tutorialForm = this.fb.group({
      excelFunction: ['', [Validators.required, Validators.minLength(2)]],
      area: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  fillFunction(fn: string) {
    this.tutorialForm.patchValue({ excelFunction: fn });
  }

  fillArea(area: string) {
    this.tutorialForm.patchValue({ area: area });
  }

  async generateExplanation() {
    if (this.tutorialForm.invalid) {
      this.tutorialForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);
    this.tutorial.set(null);

    const { excelFunction, area } = this.tutorialForm.value;

    try {
      const result = await this.geminiService.generateTutorial(excelFunction, area);
      this.tutorial.set(result);
    } catch (err: any) {
      console.error('Error generating tutorial:', err);
      this.error.set('Failed to generate tutorial. Please try again or check your API key limit.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
