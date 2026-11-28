export type Emptyton = readonly [];

export type Singleton<TItem> = readonly [TItem];

export type Multiton<TItem> = readonly [TItem, TItem, ...TItem[]];

export type Subsingleton<TItem> = Emptyton | Singleton<TItem>;

export type Inhabiton<TItem> = Singleton<TItem> | Multiton<TItem>;

export type Omniton<TItem> = Emptyton | Singleton<TItem> | Multiton<TItem>;
