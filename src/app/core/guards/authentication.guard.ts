import {inject} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot} from '@angular/router';
import {Store} from '@ngrx/store';
import {AccountActions} from '../actions';
import {AuthenticationService} from '../services';
import {ApplicationState} from '../state';
import {Observable, of} from 'rxjs';
import {selectLoggedInUser} from '../reducers';
import {catchError, filter, switchMap, take, tap} from 'rxjs/operators';
import {User} from '../models';

const getAccountFromStoreOrAPI = (store: Store<ApplicationState>): Observable<User> => {
    return store.select(selectLoggedInUser).pipe(
        tap((user: User) => {
            if (!user) {
                store.dispatch(AccountActions.loadAccount());
            }
        }),
        filter((user: User) => user != null),
        take(1)
    );
}

const isAnonymousRoute = (url: string): boolean => {
    return url.startsWith('/help');
}

const redirectToHome = (router: Router): Promise<boolean> => {
    return router.navigate(['home']);
}

const redirectToLogin = (router: Router, url: string): Promise<boolean> => {
    if (url === '') {
        return router.navigate(['login']);
    } else {
        return router.navigate(['login'], {queryParams: {returnUrl: url}});
    }
}

export const authenticationGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> => {
    // DEV MODE: Bypass authentication but still load account
    const store = inject(Store<ApplicationState>);
    return getAccountFromStoreOrAPI(store).pipe(
        switchMap(() => of(true))
    );
}

