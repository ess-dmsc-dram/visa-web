import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {environment} from 'environments/environment';
import {NotificationPayload} from '../models';
import {ObjectMapperService} from './object-mapper.service';
import {NotificationsActions} from '../actions';
import {Store} from '@ngrx/store';
import {ApplicationState} from '../state';
import {Observable, of, throwError} from "rxjs";
import {catchError, map} from "rxjs/operators";
import {Response} from "./visa-response";

@Injectable()
export class NotificationService {

    constructor(private http: HttpClient,
                private objectMapper: ObjectMapperService,
                private store: Store<ApplicationState>) {
    }

    public getAll(): Observable<NotificationPayload> {
        // DEV MODE: Return empty notifications
        const mockPayload = {
            adminNotifications: [],
            systemNotifications: []
        };
        const notificationPayload = this.objectMapper.deserialize(mockPayload, NotificationPayload);
        this.store.dispatch(NotificationsActions.loadNotificationsSuccess({adminNotifications: []}));
        return of(notificationPayload);
    }

    public getAllAcknowledged(): Observable<number[]> {
        // DEV MODE: Return empty acknowledged list
        return of([]);
    }

    public acknowledgeNotification(notificationId: number): Observable<boolean> {
        // DEV MODE: Return success
        return of(true);
    }
}
