import { Title, IconURL } from '@catalog/domain/platform/vos';

export interface IPlatformPrimitivesSchema {
  id: string;
  title: string;
  iconURL: string;
}

export interface IPlatformModelSchema {
  id: string;
  title: Title;
  iconURL: IconURL;
  createdAt: Date;
  updatedAt: Date;
}
