import { Action } from '@ngrx/store';
import { UserActions, UserActionTypes } from '../actions/user.actions';
import { UserInfo, MenuList } from '../Models/Common.model';

export const userFeatureKey = 'user';

export interface State {
  userInfo: UserInfo;
  MenuList: MenuList[];
  error: string;
}

export const initialState: State = {
  userInfo: null,
  MenuList: [],
  error: '',
};

export function reducer(state = initialState, action: UserActions): State {
  switch (action.type) {
    case UserActionTypes.LoadUsers:
      return { ...state };
    case UserActionTypes.LoadUsersSuccess:
      return { ...state, userInfo: action.payload.data, error: '' };
    case UserActionTypes.LoadUsersFailure:
      return { ...state, userInfo: null, error: action.payload.error };
    case UserActionTypes.LoadMenuLists:
      return { ...state };
    case UserActionTypes.LoadMenuListsSuccess:
      return { ...state, MenuList: action.payload.data };
    case UserActionTypes.LoadUsersFailure:
      return { ...state, userInfo: null, error: action.payload.error };
    default:
      return state;
  }
}
