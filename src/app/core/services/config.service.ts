import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {environment} from 'environments/environment';
import {Configuration} from '../models';
import {Observable, of, throwError} from "rxjs";
import {catchError, map} from "rxjs/operators";
import {Response} from "./visa-response";

export function configServiceInitializerFactory(configurationService: ConfigService): () => Observable<Configuration> {
    return () => configurationService.configuration$();
}

@Injectable()
export class ConfigService {
    private _configuration: Configuration;

    constructor(private http: HttpClient) {
    }

    configuration$(): Observable<Configuration> {
        if (this._configuration != null) {
            return of(this._configuration);
        } else {
            return this._load();
        }
    }

    reload(): Observable<Configuration> {
        this._configuration = null;
        return this.configuration$();
    }


    private _load(): Observable<Configuration> {
        // DEV MODE: Return mock config to bypass API
        const mockConfig: Configuration = {
            version: '3.7.0-dev',
            contactEmail: 'support@example.com',
            login: {
                issuer: 'http://localhost:9990/realms/VISA',
                clientId: 'visa-api',
                scope: 'openid offline_access',
                showDebugInformation: false,
                sessionChecksEnabled: false
            },
            analytics: {
                enabled: false,
                url: null,
                siteId: null
            },
            desktop: {
                allowedClipboardUrlHosts: [],
                keyboardLayouts: [
                    { name: 'English (US) keyboard', layout: 'en-us-qwerty', selected: true },
                    { name: 'English (UK) keyboard', layout: 'en-gb-qwerty', selected: false },
                    { name: 'French keyboard', layout: 'fr-fr-azerty', selected: false },
                    { name: 'German keyboard', layout: 'de-de-qwertz', selected: false }
                ]
            },
            experiments: {
                openDataIncluded: false
            }
        } as Configuration;

        this._configuration = mockConfig;
        return of(mockConfig);
    }
}
