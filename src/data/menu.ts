export type MenuCategory = 'Warm Drinks' | 'Bakery';

export type MenuFilter = 'All' | MenuCategory;

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  note: string;
  description: string;
  price: number;
  image: string;
  imageAlt: string;
  accent: 'crimson' | 'spruce';
  servingSize: string;
  tastingNotes: string;
  ingredients: string[];
  pairing: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_christmas_cafe_1797582688632.jpg';
export const EXPERIENCE_IMAGE = '/src/assets/images/cafe_experience_interior_1797582690983.jpg';

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'gingerbread-latte',
    name: 'Gingerbread Latte',
    category: 'Warm Drinks',
    note: 'House Signature',
    description:
      'Double winter-roast espresso folded into velvety steamed milk, warm molasses spice, whipped cream, and a crisp iced gingerbread star.',
    price: 6.5,
    image: '/src/assets/images/menu_gingerbread_latte_1797582687348.jpg',
    imageAlt:
      'Gingerbread Latte in a fluted cream ceramic mug topped with whipped cream, cinnamon, and a gingerbread star cookie',
    accent: 'crimson',
    servingSize: '12 oz · Hot or Iced',
    tastingNotes: 'Toasted ginger, caramelized molasses, Ceylon cinnamon, dark cocoa',
    ingredients: [
      'Double-shot house winter espresso',
      'Steamed organic whole or oat milk',
      'Slow-simmered gingerbread molasses syrup',
      'Chantilly cream & spiced gingerbread star',
    ],
    pairing: 'Christmas Cookies',
  },
  {
    id: 'hot-chocolate',
    name: 'Hot Chocolate',
    category: 'Warm Drinks',
    note: 'Belgian 70% Cacao',
    description:
      'Silky melted dark Belgian chocolate whisked over gentle heat, crowned with fire-toasted artisan marshmallows and a whole cinnamon stick.',
    price: 6.0,
    image: '/src/assets/images/menu_hot_chocolate_1797582714185.jpg',
    imageAlt:
      'Belgian Hot Chocolate in an ivory stoneware mug topped with toasted marshmallows, shaved dark chocolate, and a cinnamon stick',
    accent: 'spruce',
    servingSize: '12 oz · Rich & Velvety',
    tastingNotes: 'Deep bittersweet cacao, toasted vanilla bean, warm cinnamon bark',
    ingredients: [
      '70% single-origin Belgian couverture',
      'Velvety steamed milk with heavy cream',
      'House-whipped vanilla bean marshmallows',
      'Shaved dark chocolate curls & cinnamon stick',
    ],
    pairing: 'Red Velvet Cake',
  },
  {
    id: 'red-velvet-cake',
    name: 'Red Velvet Cake',
    category: 'Bakery',
    note: 'Baked Every Morning',
    description:
      'Three tender crimson cocoa sponge layers wrapped in whipped mascarpone cream cheese frosting, finished with sugared cranberries and rosemary.',
    price: 7.75,
    image: '/src/assets/images/menu_red_velvet_cake_1797582687531.jpg',
    imageAlt:
      'Tall slice of Red Velvet Cake with cream cheese frosting, sugared cranberries, and rosemary on a speckled ivory plate',
    accent: 'crimson',
    servingSize: '1 Generous Slice',
    tastingNotes: 'Light Dutch cocoa, tangy sweet cream, bright frosted cranberry',
    ingredients: [
      'Buttermilk cocoa velvet sponge',
      'Whipped mascarpone & Madagascar vanilla frosting',
      'Hand-sugared fresh cranberries',
      'Aromatic garden rosemary sprig',
    ],
    pairing: 'Hot Chocolate',
  },
  {
    id: 'christmas-cookies',
    name: 'Christmas Cookies',
    category: 'Bakery',
    note: 'Trio Tasting Plate',
    description:
      'An assortment of hand-decorated royal-iced gingerbread snowflakes, powdered butter shortbread stars, and spiced raspberry linzer cookies.',
    price: 5.5,
    image: '/src/assets/images/menu_christmas_cookies_1797582692560.jpg',
    imageAlt:
      'Assorted handcrafted Christmas cookies including iced gingerbread snowflakes, powdered shortbread stars, and raspberry linzer cookies',
    accent: 'spruce',
    servingSize: 'Assorted Plate of 4',
    tastingNotes: 'Cultured European butter, clove & nutmeg, ruby raspberry preserve',
    ingredients: [
      'Cultured butter & stone-ground pastry flour',
      'Spiced molasses & royal vanilla icing',
      'House-cooked tart raspberry jam',
      'Snow-dusted confectioners sugar',
    ],
    pairing: 'Gingerbread Latte',
  },
];

export const PROMO_CODE = 'MERRY20';
export const DISCOUNT_RATE = 0.2;

export const OPENING_HOURS = [
  { days: 'Monday – Thursday', hours: '7:30 AM – 8:00 PM' },
  { days: 'Friday – Saturday', hours: '8:00 AM – 10:00 PM' },
  { days: 'Sunday', hours: '8:30 AM – 7:00 PM' },
  { days: 'Christmas Eve', hours: '8:00 AM – 4:00 PM' },
];
