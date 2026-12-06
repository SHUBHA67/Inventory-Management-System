import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../models/api.models';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/** One place that turns every failed HTTP call into a friendly toast message. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const isLogin = req.url.endsWith('/auth/login');
      if (err.status === 0) {
        toast.error('Cannot reach the server. Is the backend running on port 8080?');
      } else if (err.status === 401 && isLogin) {
        toast.error('Invalid username or password.');
      } else if (err.status === 401) {
        toast.error('Your session has expired. Please log in again.');
        auth.logout();
      } else {
        const api = err.error as ApiError | Blob | null;
        let message = 'Request failed. Please try again.';
        if (api && !(api instanceof Blob) && api.message) {
          message = api.message;
          if (api.fieldErrors) {
            message += ': ' + Object.entries(api.fieldErrors).map(([f, m]) => `${f} - ${m}`).join('; ');
          }
        }
        toast.error(message);
      }
      return throwError(() => err);
    })
  );
};
