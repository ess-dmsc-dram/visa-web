import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {environment} from 'environments/environment';
import {map} from 'rxjs/operators';
import {Observable, of} from "rxjs";
import {Response} from "./visa-response";

@Injectable()
export class HelperService {

    constructor(private http: HttpClient) {
    }

    public getRandomInstanceName(): Observable<string> {
        // DEV MODE: Return a random name
        const adjectives = ['happy', 'clever', 'swift', 'bright', 'calm', 'bold', 'keen', 'wise'];
        const nouns = ['phoenix', 'dragon', 'falcon', 'tiger', 'wolf', 'eagle', 'lion', 'hawk'];
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];
        const num = Math.floor(Math.random() * 1000);
        return of(`${adj}-${noun}-${num}`);
    }

}
