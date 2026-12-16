import {Injectable} from '@angular/core';
import {ScormDataModel, ScormPlayerContext} from 'src/app/api/models/doubtfire-model';
import API_URL from 'src/app/config/constants/apiUrl';
import {UserService} from './user.service';

@Injectable({
  providedIn: 'root',
})
export class ScormAdapterService {
  private dataModel: ScormDataModel;
  private context: ScormPlayerContext;
  private xhr: XMLHttpRequest;

  constructor(private userService: UserService) {
    this.dataModel = new ScormDataModel();
    this.context = new ScormPlayerContext(this.userService.currentUser);
    this.xhr = new XMLHttpRequest();
  }

  set projectId(projectId: number) {
    this.context.projectId = projectId;
  }

  set taskDefId(taskDefId: number) {
    this.context.taskDefId = taskDefId;
  }

  set mode(mode: 'browse' | 'normal' | 'review' | 'preview') {
    this.context.mode = mode;
  }

  set testAttemptId(testAttemptId: number) {
    this.context.attemptId = testAttemptId;
  }

  get state() {
    return this.context.state;
  }

  destroy() {
    this.dataModel = new ScormDataModel();
    this.context.state = 'Uninitialized';
  }

  private refreshUserContext(): void {
    const user = this.userService.currentUser;
    this.context.user = user;
    this.context.learnerId = user.id;
    this.context.learnerName = user.firstName + ' ' + user.lastName;
  }

  private hasSuccessfulResponse(): boolean {
    return this.xhr.status >= 200 && this.xhr.status < 300;
  }

  private get attemptUpdateUrl(): string {
    return `${API_URL}/test_attempts/${this.context.attemptId}?project_id=${this.context.projectId}`;
  }

  Initialize(): string {
    // console.log('API_1484_11: Initialize');
    this.refreshUserContext();

    // TODO: error handling and reporting
    switch (this.context.state) {
      case 'Initialized':
        this.context.errorCode = 103;
        // console.log('Already Initialized');
        break;
      case 'Terminated':
        this.context.errorCode = 104;
        // console.log('Content Instance Terminated');
        break;
    }

    if (this.context.mode === 'review') {
      this.xhr.open('GET', `${API_URL}/test_attempts/${this.context.attemptId}/review`, false);
      this.xhr.setRequestHeader('ngsw-bypass', 'true');
      this.xhr.setRequestHeader('Auth-Token', this.context.user.authenticationToken);
      this.xhr.setRequestHeader('Username', this.context.user.username);

      this.xhr.send();
      // console.log(this.xhr.responseText);

      if (!this.hasSuccessfulResponse()) {
        this.context.errorCode = 101;
        console.error('Error retrieving SCORM review session:', this.xhr.responseText);
        return 'false';
      }

      const reviewSession = JSON.parse(this.xhr.responseText);
      this.dataModel.restore(reviewSession.cmi_datamodel);
      // console.log(this.dataModel.dump());

      this.context.state = 'Initialized';
      return 'true';
    }

    // TODO: move this part into the player component
    this.xhr.open(
      'GET',
      `${API_URL}/projects/${this.context.projectId}/task_def_id/${this.context.taskDefId}/test_attempts/latest`,
      false,
    );
    this.xhr.setRequestHeader('ngsw-bypass', 'true');
    this.xhr.setRequestHeader('Auth-Token', this.context.user.authenticationToken);
    this.xhr.setRequestHeader('Username', this.context.user.username);

    let noTestFound = false;
    let startNewTest = false;

    this.xhr.onload = () => {
      if (this.xhr.status == 404) {
        noTestFound = true;
      }

      // if (this.xhr.status >= 200 && this.xhr.status < 400) {
      //   console.log('Retrieved the latest attempt.');
      // } else if (this.xhr.status == 404) {
      //   console.log('Not found.');
      //   noTestFound = true;
      // } else {
      //   console.error('Error saving DataModel:', this.xhr.responseText);
      // }
    };

    this.xhr.send();
    // console.log(this.xhr.responseText);

    if (!noTestFound && !this.hasSuccessfulResponse()) {
      this.context.errorCode = 101;
      console.error('Error retrieving latest SCORM attempt:', this.xhr.responseText);
      return 'false';
    }

    if (!noTestFound) {
      const latestSession = JSON.parse(this.xhr.responseText);
      // console.log('Latest exam session:', latestSession);
      this.context.attemptId = latestSession.id;
      if (latestSession.completion_status) {
        startNewTest = true;
      }
    } else {
      startNewTest = true;
    }

    if (!startNewTest) {
      this.xhr.open('PATCH', this.attemptUpdateUrl, false);
      this.xhr.setRequestHeader('ngsw-bypass', 'true');
      this.xhr.setRequestHeader('Auth-Token', this.context.user.authenticationToken);
      this.xhr.setRequestHeader('Username', this.context.user.username);
      this.xhr.send();
      // console.log(this.xhr.responseText);

      if (!this.hasSuccessfulResponse()) {
        this.context.errorCode = 101;
        console.error('Error resuming SCORM attempt:', this.xhr.responseText);
        return 'false';
      }

      const currentSession = JSON.parse(this.xhr.responseText);
      // console.log('Current exam session:', currentSession);
      this.context.attemptId = currentSession.id;
      this.dataModel.restore(currentSession.cmi_datamodel);
      // console.log(this.dataModel.dump());
    } else {
      this.xhr.open(
        'POST',
        `${API_URL}/projects/${this.context.projectId}/task_def_id/${this.context.taskDefId}/test_attempts`,
        false,
      );
      this.xhr.setRequestHeader('ngsw-bypass', 'true');
      this.xhr.setRequestHeader('Auth-Token', this.context.user.authenticationToken);
      this.xhr.setRequestHeader('Username', this.context.user.username);
      this.xhr.send();
      // console.log(this.xhr.responseText);

      if (!this.hasSuccessfulResponse()) {
        this.context.errorCode = 101;
        console.error('Error creating SCORM attempt:', this.xhr.responseText);
        return 'false';
      }

      const currentSession = JSON.parse(this.xhr.responseText);
      // console.log('Current exam session:', currentSession);
      this.context.attemptId = currentSession.id;
      this.dataModel.restore(currentSession.cmi_datamodel);
      // console.log(this.dataModel.dump());
    }

    this.context.state = 'Initialized';
    return 'true';
  }

  Terminate(): string {
    // console.log('API_1484_11: Terminate');
    if (this.context.mode === 'review') {
      this.context.state = 'Terminated';
      return 'true';
    }
    this.refreshUserContext();

    // TODO: error handling and reporting
    switch (this.context.state) {
      case 'Uninitialized':
        this.context.errorCode = 112;
        // console.log('Termination Before Initialization');
        break;
      case 'Terminated':
        this.context.errorCode = 113;
        // console.log('Termination After Termination');
        break;
    }

    this.xhr.open('PATCH', this.attemptUpdateUrl, false);
    this.xhr.setRequestHeader('ngsw-bypass', 'true');
    this.xhr.setRequestHeader('Auth-Token', this.context.user.authenticationToken);
    this.xhr.setRequestHeader('Username', this.context.user.username);
    this.xhr.setRequestHeader('Content-Type', 'application/json');
    const requestData = {
      cmi_datamodel: JSON.stringify(this.dataModel.dump()),
      terminated: true,
    };
    this.xhr.send(JSON.stringify(requestData));
    if (!this.hasSuccessfulResponse()) {
      this.context.errorCode = 111;
      return 'false';
    }

    // all done, clearing datamodel and setting state to terminated
    this.dataModel = new ScormDataModel();
    this.context.state = 'Terminated';
    return 'true';
  }

  GetValue(element: string): string {
    const value = this.dataModel.get(element);

    // TODO: error reporting
    // TODO: can't get until init is done
    switch (this.context.state) {
      case 'Uninitialized':
        this.context.errorCode = 122;
        // console.log('Retrieve Data Before Initialization');
        break;
      case 'Terminated':
        this.context.errorCode = 123;
        // console.log('Retrieve Data After Termination');
        break;
    }

    // console.log(`API_1484_11: GetValue:`, element, value);
    return value;
  }

  SetValue(element: string, value: string): string {
    // console.log(`API_1484_11: SetValue:`, element, value);

    // TODO: error reporting
    // TODO: can't set until init is done
    switch (this.context.state) {
      case 'Uninitialized':
        this.context.errorCode = 132;
        // console.log('Store Data Before Initialization');
        break;
      case 'Terminated':
        this.context.errorCode = 133;
        // console.log('Store Data After Termination');
        break;
    }

    this.dataModel.set(element, value);
    return 'true';
  }

  Commit(): string {
    // console.log('API_1484_11: Commit');
    if (this.context.mode === 'review') {
      return 'true';
    }
    this.refreshUserContext();

    // TODO: error reporting
    // TODO: can't commit until init is done
    switch (this.context.state) {
      case 'Uninitialized':
        this.context.errorCode = 142;
        // console.log('Commit Before Initialization');
        break;
      case 'Terminated':
        this.context.errorCode = 143;
        // console.log('Commit After Termination');
        break;
    }

    this.xhr.open('PATCH', this.attemptUpdateUrl, true);
    this.xhr.setRequestHeader('ngsw-bypass', 'true');
    this.xhr.setRequestHeader('Auth-Token', this.context.user.authenticationToken);
    this.xhr.setRequestHeader('Username', this.context.user.username);
    this.xhr.setRequestHeader('Content-Type', 'application/json');
    const requestData = {
      cmi_datamodel: JSON.stringify(this.dataModel.dump()),
    };

    // this.xhr.onload = () => {
    //   if (this.xhr.status >= 200 && this.xhr.status < 400) {
    //     console.log('DataModel saved successfully.');
    //   } else {
    //     console.error('Error saving DataModel:', this.xhr.responseText);
    //   }
    // };

    // this.xhr.onerror = () => {
    //   console.error('Request failed.');
    // };

    this.xhr.send(JSON.stringify(requestData));
    this.context.errorCode = 0;
    return 'true';
  }

  GetLastError(): string {
    const lastError = this.context.errorCode.toString();
    // if (lastError !== '0') {
    //   console.log(`API_1484_11: GetLastError: ${lastError}`);
    // }
    return lastError;
  }

  GetErrorString(errorCode: string): string {
    const errorString = this.context.getErrorMessage(errorCode);
    // console.log(`API_1484_11: GetErrorString:`, errorCode, errorString);
    return errorString;
  }

  GetDiagnostic(_errorCode: string): string {
    // TODO: implement this
    // console.log(`API_1484_11: GetDiagnostic:`, errorCode);
    return 'GetDiagnostic is currently not implemented';
  }
}
