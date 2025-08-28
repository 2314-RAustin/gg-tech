import { Country } from '@catalog/domain/platform/vos/country.vo';
import { Description } from '@catalog/domain/platform/vos/description.vo';
import { IconURL } from '@catalog/domain/platform/vos/icon-url.vo';
import { PlatformStatusEnum, Status } from '@catalog/domain/platform/vos/platform-status.vo';
import { Title } from '@catalog/domain/platform/vos/title.vo';

export interface IPlatformPrimitivesSchema {
  id: string;
  title: string;
  iconURL: string;
  countryOfOrigin?: string;
  launchDate?: Date | string;
  description?: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPlatformModelSchema {
  id: string;
  title: Title;
  iconURL: IconURL;
  countryOfOrigin?: Country;
  launchDate?: Date;
  description?: Description;
  status: Status;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICreatePlatformSchema {
  id: string;
  title: string;
  iconURL: string;
  countryOfOrigin?: string;
  launchDate?: Date;
  description?: string;
}

export interface IUpdatePlatformSchema {
  name?: string;
  description?: string;
  status?: PlatformStatusEnum;
}
