declare module "fs" {
  const fs: {
    readFileSync(path: string, encoding: string): string;
  };
  export = fs;
}

declare module "url" {
  class URL {
    constructor(value: string);
    searchParams: {
      get(key: string): string | null;
      has(key: string): boolean;
    };
    pathname: string;
  }
  export { URL };
}

declare const process: {
  argv: string[];
};
