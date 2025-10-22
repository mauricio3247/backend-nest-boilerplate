export class AuthJwtPayload {
  country: string;
  roles: string[];
  first_name: string;
  last_name: string;
  email: string;
  pharmacy: string;
  userId: string;
  platform: string;
  constructor(
    country: string,
    roles: string[],
    first_name: string,
    last_name: string,
    email: string,
    pharmacy: string,
    id: string,
    platform: string,
  ) {
    this.country = country;
    this.roles = roles;
    this.first_name = first_name;
    this.last_name = last_name;
    this.email = email;
    this.pharmacy = pharmacy;
    this.userId = id;
    this.platform = platform;
  }

  isShopperUser(): boolean {
    return this.roles.includes('user');
  }
}
