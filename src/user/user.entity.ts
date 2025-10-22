export class UserEntity {
  id: string;
  country?: string;
  password?: string;
  first_name?: string;
  last_name?: string;
  email: string;
  address?: any[];
  active?: boolean;
  platform?: string;
  pharmacy?: string;
  cart?: any[];
  info?: {
    first_name: string;
    last_name: string;
    phone: string;
    sex: string;
    rut: string;
    age: string;
  };
  roles?: string[];
  social_google_id?: string;
  social_facebook_id?: string;

  constructor(
    id: string,
    email: string,
    country?: string,
    password?: string,
    first_name?: string,
    last_name?: string,
    address?: any[],
    active?: boolean,
    platform?: string,
    pharmacy?: string,
    cart?: any[],
    info?: {
      first_name: string;
      last_name: string;
      phone: string;
      sex: string;
      rut: string;
      age: string;
    },
    roles?: string[],
    social_google_id?: string,
    social_facebook_id?: string,
  ) {
    this.id = id;
    this.email = email;
    this.country = country;
    this.password = password;
    this.first_name = first_name;
    this.last_name = last_name;
    this.address = address;
    this.active = active;
    this.platform = platform;
    this.pharmacy = pharmacy;
    this.cart = cart;
    this.info = info;
    this.roles = roles;
    this.social_google_id = social_google_id;
    this.social_facebook_id = social_facebook_id;
  }
}
