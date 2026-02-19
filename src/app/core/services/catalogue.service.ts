import {HttpClient, HttpParams} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {environment} from 'environments/environment';
import {Observable, of} from 'rxjs';
import {map} from 'rxjs/operators';
import {ImagePlans, Plan} from '../models';
import {ObjectMapperService} from './object-mapper.service';
import {Response} from "./visa-response";

@Injectable()
export class CatalogueService {
    constructor(private http: HttpClient,
                private objectMapper: ObjectMapperService) {
    }

    public getPlansForExperiments(experiments: string[]): Observable<Plan[]> {
        // DEV MODE: Always return mock plans
        return this.getPlans();
    }

    public getPlans(): Observable<Plan[]> {
        // DEV MODE: Return mock plans with images supporting Jupyter
        const mockPlans = [
            {
                id: 1,
                preset: true,
                image: {
                    id: 1,
                    name: 'Scientific Linux with Jupyter',
                    version: '7.9',
                    description: 'Scientific computing environment with JupyterLab',
                    icon: 'visa-logo.png',
                    computeId: 'img-1',
                    visible: true,
                    deleted: false,
                    protocols: [
                        { id: 1, name: 'WEBX' },
                        { id: 2, name: 'JUPYTER' }
                    ],
                    defaultVdiProtocol: { id: 1, name: 'WEBX' }
                },
                flavour: {
                    id: 1,
                    name: 'Medium',
                    cpu: 4,
                    memory: 8192,
                    lifetimeMinutes: 10080,
                    available: true,
                    availableAt: null,
                    devices: []
                }
            },
            {
                id: 2,
                preset: true,
                image: {
                    id: 2,
                    name: 'Ubuntu Desktop',
                    version: '22.04',
                    description: 'Standard desktop environment',
                    icon: 'cloud.png',
                    computeId: 'img-2',
                    visible: true,
                    deleted: false,
                    protocols: [
                        { id: 3, name: 'GUACD' }
                    ],
                    defaultVdiProtocol: { id: 3, name: 'GUACD' }
                },
                flavour: {
                    id: 2,
                    name: 'Small',
                    cpu: 2,
                    memory: 4096,
                    lifetimeMinutes: 20160,
                    available: true,
                    availableAt: null,
                    devices: []
                }
            },
            {
                id: 3,
                preset: false,
                image: {
                    id: 1,
                    name: 'Scientific Linux with Jupyter',
                    version: '7.9',
                    description: 'Scientific computing environment with JupyterLab',
                    icon: 'visa-logo.png',
                    computeId: 'img-1',
                    visible: true,
                    deleted: false,
                    protocols: [
                        { id: 1, name: 'WEBX' },
                        { id: 2, name: 'JUPYTER' }
                    ],
                    defaultVdiProtocol: { id: 1, name: 'WEBX' }
                },
                flavour: {
                    id: 3,
                    name: 'Large',
                    cpu: 8,
                    memory: 16384,
                    lifetimeMinutes: 10080,
                    available: true,
                    availableAt: null,
                    devices: []
                }
            }
        ];
        return of(mockPlans.map((plan) => this.objectMapper.deserialize(plan, Plan)));
    }

    public convertPlansToImagePlans(plans: Plan[]): ImagePlans[] {
        const allImagePlans = new Array<ImagePlans>();
        if (plans != null) {
            plans.forEach((plan) => {
                let imagePlans = allImagePlans.find((anImagePlans) => anImagePlans.image.id === plan.image.id);
                if (imagePlans == null) {
                    imagePlans = new ImagePlans(plan.image);
                    allImagePlans.push(imagePlans);
                }
                imagePlans.addPlan(plan);
            });
        }

        return allImagePlans;
    }

}
