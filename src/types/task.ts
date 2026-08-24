export enum TaskPriority {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
}

export enum TaskStatus {
  PENDING = "pending",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
}

export enum UserRole {
  USER = "user",
  ADMIN = "admin",
}

export enum Gender {
  MALE = "male",
  FEMALE = "female",
}

export interface ITask {
  _id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  completed: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IGetTasksResponse {
  count: number;
  tasks: ITask[];
}

export interface ICreateTaskInput {
  title: string;
  priority?: TaskPriority;
  status?: TaskStatus;
}

export interface IUpdateTaskInput {
  title?: string;
  completed?: boolean;
  priority?: TaskPriority;
  status?: TaskStatus;
}