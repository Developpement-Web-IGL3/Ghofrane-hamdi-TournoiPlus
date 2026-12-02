export type JoinRequestStatus = 'pending' | 'approved' | 'rejected';

export interface TeamJoinRequest {
  id: string;
  teamId: string;
  teamName: string;
  playerEmail: string;
  status: JoinRequestStatus;
  reason: string;
}
