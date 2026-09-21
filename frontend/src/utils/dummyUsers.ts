import type { User } from '../types';
import { DEMO_PASSWORD } from './constants';

export interface DemoAccount {
  user: User;
  password: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    password: DEMO_PASSWORD,
    user: {
      _id: 'u_krunal_patel',
      name: 'Krunal Patel',
      email: 'krunal.patel@leavesync.in',
      role: 'EMPLOYEE',
    },
  },
  {
    password: DEMO_PASSWORD,
    user: {
      _id: 'u_bhavya_shah',
      name: 'Bhavya Shah',
      email: 'bhavya.shah@leavesync.in',
      role: 'MANAGER',
    },
  },
  {
    password: DEMO_PASSWORD,
    user: {
      _id: 'u_jignesh_mehta',
      name: 'Jignesh Mehta',
      email: 'jignesh.mehta@leavesync.in',
      role: 'HR',
    },
  },
];
