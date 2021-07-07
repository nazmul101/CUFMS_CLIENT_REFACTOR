import { createFeatureSelector, createSelector } from '@ngrx/store';
import {State} from "../reducers/user.reducer";

const getUserInfoFeatureState = createFeatureSelector<State>('user');

export const getUserInfo = createSelector(
  getUserInfoFeatureState, state => state.userInfo
)
export const getUserInfoError = createSelector(
  getUserInfoFeatureState, state => state.error
)

