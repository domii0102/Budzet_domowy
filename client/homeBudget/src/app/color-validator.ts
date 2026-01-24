import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Color } from '../models/Category';


export function colorValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const inputColor = control.value;
    const allowedColors = Object.values(Color);

    if (!allowedColors.includes(inputColor)) {
      return { invalidColor: true };
    }
    return null;

  }
}


