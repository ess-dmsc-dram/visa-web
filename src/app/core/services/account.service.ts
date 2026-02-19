import {HttpClient, HttpParams} from '@angular/common/http';
import {Injectable} from '@angular/core';
import Guacamole from 'guacamole-common-js';
import {environment} from 'environments/environment';
import {Observable, of} from 'rxjs';
import {map} from 'rxjs/operators';
import {
    Experiment,
    Instance, InstanceExtensionRequest,
    InstanceSessionMember,
    InstanceState,
    Instrument,
    Member,
    Paginated, PersonalAccessToken,
    Quota,
    User
} from '../models';
import {ObjectMapperService} from './object-mapper.service';
import {WebXWebSocketTunnel} from '@illgrenoble/webx-client';
import {Response} from "./visa-response";
import {InstancesFilterState, toParams} from "./models/instances-filter-state.model";

@Injectable()
export class AccountService {
    // DEV MODE: Store mock instances so newly created ones show up
    private static mockInstancesData: any[] = null;

    private getMockInstancesData(): any[] {
        if (AccountService.mockInstancesData === null) {
            const mockUser = {
                id: '1',
                firstName: 'Demo',
                lastName: 'User',
                fullName: 'Demo User',
                email: 'demo@example.com',
                affiliation: { id: 1, name: 'Demo Org', town: 'City', countryCode: 'FR' },
                activeUserRoles: [{ name: 'STAFF', expiresAt: null }]
            };

            AccountService.mockInstancesData = [
                // Instance WITH Jupyter support - ACTIVE
                {
                    id: 1,
                    uid: 'abc-123',
                    computeId: 'compute-1',
                    name: 'Data Analysis Workstation',
                    ipAddress: '192.168.1.10',
                    comments: 'Test instance with Jupyter',
                    createdAt: '2026-01-01T10:00:00Z',
                    state: 'ACTIVE',
                    lastSeenAt: new Date().toISOString(),
                    lastInteractionAt: new Date().toISOString(),
                    expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                    terminationDate: null,
                    screenWidth: 1920,
                    screenHeight: 1080,
                    canConnectWhileOwnerAway: false,
                    unrestrictedAccess: false,
                    deleteRequested: false,
                    keyboardLayout: 'en-us',
                    activeProtocols: ['WEBX', 'JUPYTER'],
                    publicAccessToken: null,
                    publicAccessRole: null,
                    lifetimeMinutes: 10080,
                    membership: { id: 1, role: 'OWNER', user: mockUser },
                    members: [{ id: 1, role: 'OWNER', user: mockUser }],
                    experiments: [],
                    vdiProtocol: { id: 1, name: 'WEBX' },
                    plan: {
                        id: 1,
                        preset: true,
                        image: {
                            id: 1,
                            name: 'Scientific Linux',
                            version: '7.9',
                            description: 'Scientific computing environment',
                            icon: 'linux',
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
                    }
                },
                // Instance WITHOUT Jupyter support - ACTIVE
                {
                    id: 2,
                    uid: 'def-456',
                    computeId: 'compute-2',
                    name: 'Basic Desktop',
                    ipAddress: '192.168.1.11',
                    comments: 'Test instance without Jupyter',
                    createdAt: '2026-01-05T14:00:00Z',
                    state: 'ACTIVE',
                    lastSeenAt: new Date().toISOString(),
                    lastInteractionAt: new Date().toISOString(),
                    expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
                    terminationDate: null,
                    screenWidth: 1920,
                    screenHeight: 1080,
                    canConnectWhileOwnerAway: false,
                    unrestrictedAccess: false,
                    deleteRequested: false,
                    keyboardLayout: 'en-us',
                    activeProtocols: ['GUACD'],
                    publicAccessToken: null,
                    publicAccessRole: null,
                    lifetimeMinutes: 20160,
                    membership: { id: 2, role: 'OWNER', user: mockUser },
                    members: [{ id: 2, role: 'OWNER', user: mockUser }],
                    experiments: [],
                    vdiProtocol: { id: 2, name: 'GUACD' },
                    plan: {
                        id: 2,
                        preset: true,
                        image: {
                            id: 2,
                            name: 'Ubuntu Desktop',
                            version: '22.04',
                            description: 'Standard desktop environment',
                            icon: 'ubuntu',
                            computeId: 'img-2',
                            visible: true,
                            deleted: false,
                            protocols: [
                                { id: 2, name: 'GUACD' }
                            ],
                            defaultVdiProtocol: { id: 2, name: 'GUACD' }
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
                    }
                },
                // Instance WITH Jupyter support - STOPPED (to test disabled button)
                {
                    id: 3,
                    uid: 'ghi-789',
                    computeId: 'compute-3',
                    name: 'ML Training Environment',
                    ipAddress: null,
                    comments: 'Stopped instance with Jupyter',
                    createdAt: '2025-12-20T09:00:00Z',
                    state: 'STOPPED',
                    lastSeenAt: new Date().toISOString(),
                    lastInteractionAt: new Date().toISOString(),
                    expirationDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
                    terminationDate: null,
                    screenWidth: 1920,
                    screenHeight: 1080,
                    canConnectWhileOwnerAway: false,
                    unrestrictedAccess: false,
                    deleteRequested: false,
                    keyboardLayout: 'en-us',
                    activeProtocols: [],
                    publicAccessToken: null,
                    publicAccessRole: null,
                    lifetimeMinutes: 10080,
                    membership: { id: 3, role: 'OWNER', user: mockUser },
                    members: [{ id: 3, role: 'OWNER', user: mockUser }],
                    experiments: [],
                    vdiProtocol: { id: 1, name: 'WEBX' },
                    plan: {
                        id: 3,
                        preset: true,
                        image: {
                            id: 3,
                            name: 'ML Workstation',
                            version: '2.0',
                            description: 'Machine learning environment',
                            icon: 'python',
                            computeId: 'img-3',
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
                }
            ];
        }
        return AccountService.mockInstancesData;
    }

    constructor(private http: HttpClient,
                private objectMapper: ObjectMapperService) {
    }

    public getInformation(): Observable<User> {
        // DEV MODE: Return mock user with STAFF role for experiment-free instances
        const mockUserData = {
            id: '1',
            firstName: 'Demo',
            lastName: 'User',
            fullName: 'Demo User',
            email: 'demo@example.com',
            affiliation: {
                id: 1,
                name: 'Demo Organization',
                town: 'Demo City',
                countryCode: 'FR'
            },
            activeUserRoles: [
                { name: 'STAFF', expiresAt: null }
            ]
        };
        return of(this.objectMapper.deserialize(mockUserData, User));
    }

    public getExperiments(pageSize: number = 5,
                          pageNumber = 1,
                          filter: {instrumentId?: number, proposals?: string[], fromYear?: number, toYear?: number, includeOpenData?: boolean, dois?: string[]},
                          orderBy?: { value: string, descending: boolean }): Observable<Paginated<Experiment>> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/experiments`;
        let params = new HttpParams();
        if (pageNumber !== null) {
            params = params.append('page', pageNumber.toString());
        }
        if (pageSize !== null) {
            params = params.append('limit', pageSize.toString());
        }
        if (filter && filter.instrumentId) {
            params = params.append('instrumentId', filter.instrumentId.toString());
        }
        if (filter && filter.fromYear) {
            params = params.append('startDate', `${filter.fromYear}-01-01`);
        }
        if (filter && filter.toYear) {
            params = params.append('endDate', `${filter.toYear}-12-31`);
        }
        if (filter && filter.includeOpenData) {
            params = params.append('includeOpenData', 'true');
        }
        if (filter && filter.proposals) {
            params = params.appendAll({'proposal': filter.proposals});
        }
        if (filter && filter.dois) {
            params = params.appendAll({'doi': filter.dois});
        }
        if (orderBy) {
            params = params.append('orderBy', orderBy.value);
            params = params.append('descending', `${orderBy.descending}`);
        }
        return this.http.get<Response<Experiment[]>>(url, {params})
            .pipe(map((response) => {
                const data = response.data;
                const {count, page, limit} = response._metadata;
                const experiments = data.map((experiment) => this.objectMapper.deserialize(experiment, Experiment));
                const errors = response.errors;
                return new Paginated<Experiment>(count, page, limit, experiments, errors);
            }));
    }

    public getInstances(): Observable<Instance[]> {
        // DEV MODE: Return mock instances from shared data
        return of(this.getMockInstancesData().map((instance) => this.objectMapper.deserialize(instance, Instance)));
    }

    public getInstancesForSupport(filter: InstancesFilterState): Observable<Paginated<Instance>> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/support`;
        const params = toParams(filter);

        return this.http.get<Response<Instance[]>>(url, {params}).pipe(
            map((response) => {
                const data = response.data;
                const {count, page, limit} = response._metadata;
                const instances = data.map((instance) => this.objectMapper.deserialize(instance, Instance));
                return new Paginated<Instance>(count, page, limit, instances);
            }));
    }

    public getInstance(uid: string, accessToken?: string): Observable<Instance> {
        const baseUrl = environment.paths.api;
        const url = accessToken ? `${baseUrl}/account/instances/${uid}?access_token=${accessToken}` : `${baseUrl}/account/instances/${uid}`;
        return this.http.get<Response<Instance>>(url).pipe(
            map((response) => {
                const instance = response.data;
                return this.objectMapper.deserialize(instance, Instance);
            })
        );
    }

    public getInstruments(): Observable<Instrument[]> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/experiments/instruments`;
        return this.http.get<Response<Instrument[]>>(url).pipe(
            map((response) => {
                const instruments = response.data;
                return instruments.map((instrument) => this.objectMapper.deserialize(instrument, Instrument));
            })
        );
    }

    public getExperimentYears(): Observable<number[]> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/experiments/years`;
        return this.http.get<Response<number[]>>(url).pipe(
            map((response) => {
                const years = response.data;
                return years;
            })
        );
    }

    public getMembersForInstance(instance: Instance): Observable<Member[]> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/members`;
        return this.http.get<Response<Member[]>>(url).pipe(
            map((response) => {
                const data = response.data;
                return data.map((member) => this.objectMapper.deserialize(member, Member));
            })
        );
    }

    public getSessionMembersForInstance(instance: Instance): Observable<InstanceSessionMember[]> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/sessions/active/members`;
        return this.http.get<Response<InstanceSessionMember[]>>(url).pipe(
            map((response) => {
                const data = response.data;
                return data.map((member) => this.objectMapper.deserialize(member, InstanceSessionMember));
            })
        );
    }

    public createMemberForInstance(instance: Instance, member: Member): Observable<Member> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/members`;
        const body = {
            role: member.role,
            userId: member.user.id,
        };
        return this.http.post<Response<Member>>(url, body).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, Member);
            })
        );
    }

    public updateMemberForInstance(instance: Instance, member: Member): Observable<Member> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/members/${member.id}`;
        const body = {
            role: member.role,
        };
        return this.http.put<Response<Member>>(url, body).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, Member);
            })
        );
    }

    public deleteMemberFromInstance(instance: Instance, member: Member): Observable<void> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/members/${member.id}`;
        return this.http.delete<Response<void>>(url).pipe(
            map(() => null)
        );
    }

    public getPersonalAccessTokens(instance: Instance): Observable<PersonalAccessToken[]> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/personal_access_tokens`;
        return this.http.get<Response<PersonalAccessToken[]>>(url).pipe(
            map((response) => {
                const data = response.data;
                return data.map((token) => this.objectMapper.deserialize(token, PersonalAccessToken));
            })
        );
    }

    public createPersonalAccessToken(instance: Instance, name: string, role: string): Observable<PersonalAccessToken> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/personal_access_tokens`;
        return this.http.post<Response<PersonalAccessToken>>(url, {name, role}).pipe(
            map((response) => {
                const token = response.data;
                return this.objectMapper.deserialize(token, PersonalAccessToken);
            })
        );
    }

    public updatePersonalAccessToken(instance: Instance, token: PersonalAccessToken): Observable<PersonalAccessToken> {
        const {id, name, role} = token;
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/personal_access_tokens/${token.id}`;
        return this.http.put<Response<PersonalAccessToken>>(url, {id, name, role}).pipe(
            map((response) => {
                const token = response.data;
                return this.objectMapper.deserialize(token, PersonalAccessToken);
            })
        );
    }

    public deletePersonalAccessToken(instance: Instance, tokenId: number): Observable<void> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/personal_access_tokens/${tokenId}`;
        return this.http.delete<void>(url);
    }

    public createPublicAccessToken(instance: Instance, role: string): Observable<Instance> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/public_access_token`;
        const body = { role };
        return this.http.post<Response<Instance>>(url, body).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, Instance);
            })
        );
    }

    public updatePublicAccessToken(instance: Instance, role: string): Observable<Instance> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/public_access_token`;
        const body = { role };
        return this.http.put<Response<Instance>>(url, body).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, Instance);
            })
        );
    }

    public deletePublicAccessToken(instance: Instance): Observable<Instance> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/public_access_token`;
        return this.http.delete<Response<Instance>>(url).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, Instance);
            })
        );
    }

    public getUsersByLastName(lastName: string): Observable<User[]> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/users/_search?name=${lastName}`;
        return this.http.get<Response<User[]>>(url).pipe(
            map((response) => {
                const data = response.data;
                return data.map((user) => this.objectMapper.deserialize(user, User));
            })
        );
    }

    public getUserById(id: number): Observable<User> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/users/${id}`;
        return this.http.get<Response<User>>(url).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, User);
            })
        );
    }

    public getExperimentalTeamForInstance(instance: Instance): Observable<User[]> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/experiments/team`;
        return this.http.get<Response<User[]>>(url).pipe(
            map((response) => {
                const data = response.data;
                return data.map((user) => this.objectMapper.deserialize(user, User));
            })
        );
    }

    public getScientificSupportUsers(): Observable<User[]> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/users/support`;
        return this.http.get<Response<User[]>>(url).pipe(
            map((response) => {
                const users = response.data;
                return users.map((user) => this.objectMapper.deserialize(user, User));
            })
        );
    }

    public createInstance(instance: Instance, acceptedTerms = false): Observable<Instance> {
        // DEV MODE: Return mock created instance
        const mockUser = {
            id: '1',
            firstName: 'Demo',
            lastName: 'User',
            fullName: 'Demo User',
            email: 'demo@example.com',
            affiliation: { id: 1, name: 'Demo Org', town: 'City', countryCode: 'FR' },
            activeUserRoles: [{ name: 'STAFF', expiresAt: null }]
        };

        const newInstanceId = Math.floor(Math.random() * 1000) + 100;
        const mockInstance = {
            id: newInstanceId,
            uid: `new-${newInstanceId}`,
            computeId: `compute-${newInstanceId}`,
            name: instance.name,
            ipAddress: null,
            comments: instance.comments,
            createdAt: new Date().toISOString(),
            state: 'BUILDING',
            lastSeenAt: new Date().toISOString(),
            lastInteractionAt: new Date().toISOString(),
            expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            terminationDate: null,
            screenWidth: instance.screenWidth,
            screenHeight: instance.screenHeight,
            canConnectWhileOwnerAway: false,
            unrestrictedAccess: false,
            deleteRequested: false,
            keyboardLayout: instance.keyboardLayout,
            activeProtocols: [],
            publicAccessToken: null,
            publicAccessRole: null,
            lifetimeMinutes: instance.lifetimeMinutes,
            membership: { id: 1, role: 'OWNER', user: mockUser },
            members: [{ id: 1, role: 'OWNER', user: mockUser }],
            experiments: [],
            vdiProtocol: { id: instance.vdiProtocol.id, name: instance.vdiProtocol.name },
            plan: {
                id: instance.plan.id,
                preset: true,
                image: {
                    id: instance.plan.image.id,
                    name: instance.plan.image.name,
                    version: instance.plan.image.version,
                    description: instance.plan.image.description,
                    icon: 'visa-logo.png',
                    protocols: instance.plan.image.protocols.map(p => ({ id: p.id, name: p.name })),
                    defaultVdiProtocol: { id: instance.vdiProtocol.id, name: instance.vdiProtocol.name }
                },
                flavour: {
                    id: instance.plan.flavour.id,
                    name: instance.plan.flavour.name,
                    cpu: instance.plan.flavour.cpu,
                    memory: instance.plan.flavour.memory,
                    lifetimeMinutes: instance.plan.flavour.lifetimeMinutes,
                    available: true,
                    availableAt: null,
                    devices: []
                }
            }
        };

        // Add to shared mock data so it shows up in getInstances()
        this.getMockInstancesData().unshift(mockInstance);

        return of(this.objectMapper.deserialize(mockInstance, Instance));
    }

    public updateInstance(instance: Instance, newData: any): Observable<Instance> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}`;
        return this.http.put<Response<Instance>>(url, newData).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, Instance);
            })
        );
    }

    public deleteInstance(instance: Instance): Observable<Instance> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}`;
        return this.http.delete<Response<Instance>>(url).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, Instance);
            })
        );
    }

    public getInstanceState(instance: Instance): Observable<InstanceState> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/state`;
        return this.http.get<Response<InstanceState>>(url).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, InstanceState);
            })
        );
    }

    public instanceReboot(instance: Instance): Observable<Instance> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/actions/reboot`;
        return this.http.post<Response<Instance>>(url, null).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, Instance);
            })
        );
    }

    public instanceShutdown(instance: Instance): Observable<Instance> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/actions/shutdown`;
        return this.http.post<Response<Instance>>(url, null).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, Instance);
            })
        );
    }

    public instanceStart(instance: Instance): Observable<Instance> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/actions/start`;
        return this.http.post<Response<Instance>>(url, null).pipe(
            map((response) => {
                const data = response.data;
                return this.objectMapper.deserialize(data, Instance);
            })
        );
    }

    public createInstanceAuthenticationTicket(instance: Instance, publicAccessToken?: string): Observable<string> {
        const baseUrl = environment.paths.api;
        const url = publicAccessToken ? `${baseUrl}/account/instances/${instance.uid}/auth/token/${publicAccessToken}` : `${baseUrl}/account/instances/${instance.uid}/auth/token`;
        return this.http.post<Response<{token: string}>>(url, null).pipe(
            map((response) => {
                const data = response.data;
                return data.token;
            })
        );
    }

    public createClientAuthenticationToken(clientId: string): Observable<string> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/clients/${clientId}/auth/token`;
        return this.http.post<Response<{token: string}>>(url, null).pipe(
            map((response) => {
                const data = response.data;
                return data.token;
            })
        );
    }

    public createGuacamoleRemoteDesktopTunnel(token: string, clientId: string): Guacamole.WebSocketTunnel {
        const path = `${environment.paths.vdi}/${token}/${clientId}/guacamole`;
        return new Guacamole.WebSocketTunnel(path);
    }

    public createWebXRemoteDesktopTunnel(token: string, clientId: string): WebXWebSocketTunnel {
        const path = `${environment.paths.vdi}/${token}/${clientId}/webx`;
        return new WebXWebSocketTunnel(path);
    }

    public getQuotas(): Observable<Quota> {
        // DEV MODE: Return mock quotas
        const mockQuota = {
            maxInstances: 10,
            totalInstances: 3,
            availableInstances: 7
        };
        return of(this.objectMapper.deserialize(mockQuota, Quota));
    }

    public getExperimentCount(): Observable<number> {
        // DEV MODE: Return mock experiment count
        return of(5);
    }

    public createThumbnailForInstance(instance: Instance, thumbnail: Blob): Observable<boolean> {
        const baseUrl = environment.paths.api;
        const formData = new FormData();
        formData.append('file', thumbnail);
        const url = `${baseUrl}/account/instances/${instance.uid}/thumbnail`;
        return this.http.post<FormData>(url, formData)
            .pipe(map((res) => true));
    }

    public getThumbnailDataForInstanceUid(uid: string): Observable<Blob> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${uid}/thumbnail`;
        return this.http.get(url, {responseType: 'blob'});
    }

    public getInstanceLifetimeExtension(instance: Instance): Observable<InstanceExtensionRequest> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/extension`;
        return this.http.get<Response<InstanceExtensionRequest>>(url).pipe(map((result) => {
            const data = result.data;
            return this.objectMapper.deserialize(data, InstanceExtensionRequest);
        }));
    }

    public requestInstanceLifetimeExtension(instance: Instance, comments: string): Observable<InstanceExtensionRequest> {
        const baseUrl = environment.paths.api;
        const url = `${baseUrl}/account/instances/${instance.uid}/extension`;
        return this.http.post<Response<InstanceExtensionRequest>>(url, {comments}).pipe(map((result) => {
            const data = result.data;
            return this.objectMapper.deserialize(data, InstanceExtensionRequest);
        }));

    }
}
