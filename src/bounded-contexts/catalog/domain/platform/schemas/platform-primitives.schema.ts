import {
  Title,
  IconURL,
  Country,
  LaunchDate,
  PlatformDescription,
} from '@catalog/domain/platform/vos';

export interface IPlatformPrimitivesSchema {
  id: string;
  title: string;
  iconURL: string;
  countryOfOrigin?: string;
  launchDate?: Date | string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPlatformModelSchema {
  id: string;
  title: Title;
  iconURL: IconURL;
  countryOfOrigin?: Country;
  launchDate?: LaunchDate;
  description?: PlatformDescription;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICreatePlatformSchema {
  id: string;
  title: string;
  iconURL: string;
  countryOfOrigin?: string;
  launchDate?: Date | string;
  description?: string;
}
