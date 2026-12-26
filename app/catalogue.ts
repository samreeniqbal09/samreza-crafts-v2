// Illustrative content for the design review. Replace with the approved catalogue before launch.
export interface Gift {
  id: string
  name: string
  group: string
  price: number
  note: string
  occasions: string[]
  src?: string
  crop?: [number, number, number]
  options?: string[]
  personal?: boolean
}

export const categories = ['All gifts', 'Bouquets', 'Cards', 'Gift Boxes', 'Baskets', 'Bracelets']
export const toSlug = (name: string) => name.toLowerCase().replace(/ /g, '-')
export const categoryFromSlug = (slug: string) =>
  categories.find((category) => toSlug(category) === slug)
export const occasions = ['Birthday', 'Anniversary', 'Thank you']
export const gifts: Gift[] = [
  { id: 'roses', name: 'Blush Rose Bouquet', group: 'Bouquets', price: 2400, note: 'Pink roses and baby’s breath', occasions: ['Birthday', 'Anniversary'], src: '/roses.jpg' },
  { id: 'box', name: 'Sage Ribbon Box', group: 'Gift Boxes', price: 1850, note: 'Choose your wrapping', occasions: ['Thank you', 'Birthday'], src: '/box.jpg', options: ['Sage green', 'Ivory and pink'] },
  { id: 'card', name: 'Floral Birthday Card', group: 'Cards', price: 450, note: 'Layered paper flowers', occasions: ['Birthday'], crop: [58, 111, 218] },
  { id: 'bracelet', name: 'Beaded Bracelet', group: 'Bracelets', price: 850, note: 'Add a name or initials', occasions: ['Birthday', 'Anniversary'], crop: [348, 332, 135], personal: true },
  { id: 'basket', name: 'Floral Gift Basket', group: 'Baskets', price: 3200, note: 'Woven basket with flowers', occasions: ['Thank you', 'Anniversary'], src: '/basket.jpg' },
  { id: 'sweet', name: 'Chocolate Gift Box', group: 'Gift Boxes', price: 1650, note: 'A selection of chocolates', occasions: ['Thank you', 'Birthday'], crop: [90, 359, 187] },
  { id: 'bouquet', name: 'Chocolate Bouquet', group: 'Bouquets', price: 1950, note: 'Wrapped chocolate treats', occasions: ['Birthday', 'Anniversary'], crop: [1561, 333, 162] },
  { id: 'pink', name: 'Pink Ribbon Box', group: 'Gift Boxes', price: 1250, note: 'Finished with a satin bow', occasions: ['Thank you', 'Birthday'], src: '/pink.jpg' }
]

export const money = (value: number) => 'Rs. ' + value.toLocaleString('en-PK')
export interface Line {
  gift: Gift
  option: string
  note: string
  quantity: number
}
