import { Action } from '@ngrx/store';
import { UserInfo, MenuList } from '../Models/Common.model';

export enum UserActionTypes {
  LoadUsers = '[User] Load Users',
  LoadUsersSuccess = '[User] Load Users Success',
  LoadUsersFailure = '[User] Load Users Failure',
  LoadMenuLists= "LOAD_USER_MENU_LIST",
  LoadMenuListsSuccess = 'LOAD_USER_MENU_LIST_SUCCESS',
  LoadMenuListFailure = 'LOAD_USER_MENU_LIST_FAILURE',

}

export class LoadUsers implements Action {
  readonly type = UserActionTypes.LoadUsers;
}

export class LoadUsersSuccess implements Action {
  readonly type = UserActionTypes.LoadUsersSuccess;
  constructor(public payload: { data: UserInfo }) {}
}

export class LoadUsersFailure implements Action {
  readonly type = UserActionTypes.LoadUsersFailure;
  constructor(public payload: { error: any }) {}
}


export class LoadMenuLists implements Action {
  readonly type = UserActionTypes.LoadMenuLists;
  constructor(public payload: { data: number }) {}
}

export class LoadMenuListsSuccess implements Action {
  readonly type = UserActionTypes.LoadMenuListsSuccess;
  constructor(public payload: { data: MenuList[] }) {}
}

export class LoadMenuListFailure implements Action {
  readonly type = UserActionTypes.LoadMenuListFailure;
  constructor(public payload: { error: any }) {}
}

export type UserActions = LoadUsers | LoadUsersSuccess | LoadUsersFailure | LoadMenuLists | LoadMenuListsSuccess | LoadMenuListFailure;
