export interface BaubleSlot {
  day: number
  x: number     // % de la largeur du sapin (centre de la boule)
  y: number     // % de la hauteur
  size: number  // % de la largeur du sapin
}

// Images : triées par nom, réutilisées en boucle (17 images pour 24 jours)
const files = import.meta.glob('../assets/images/baubles/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>
const images = Object.keys(files).sort().map((k) => files[k])

export const getBaubleImage = (day: number) => images[(day - 1) % images.length]

export const BAUBLES: BaubleSlot[] = [{"day":1,"x":39.2,"y":46.7,"size":9},{"day":2,"x":67,"y":55.4,"size":9},{"day":3,"x":16.5,"y":68.6,"size":9},{"day":4,"x":34.8,"y":24.4,"size":9},{"day":5,"x":20.8,"y":56.6,"size":9},{"day":6,"x":58.6,"y":33.5,"size":9},{"day":7,"x":51.2,"y":58.9,"size":9},{"day":8,"x":35.8,"y":60.3,"size":9},{"day":9,"x":37.1,"y":82.1,"size":9},{"day":10,"x":58.7,"y":21.8,"size":9},{"day":11,"x":68.8,"y":40.2,"size":9},{"day":12,"x":48.4,"y":25.6,"size":9},{"day":13,"x":12.8,"y":86,"size":9},{"day":14,"x":81.6,"y":69,"size":9},{"day":15,"x":26.2,"y":44.3,"size":9},{"day":16,"x":53.2,"y":44.9,"size":9},{"day":17,"x":78,"y":49.4,"size":9},{"day":18,"x":67,"y":69.4,"size":9},{"day":19,"x":38.3,"y":34,"size":9},{"day":20,"x":92.5,"y":83.8,"size":9},{"day":21,"x":66,"y":81.7,"size":9},{"day":22,"x":33.9,"y":72.6,"size":9},{"day":23,"x":50.4,"y":72.7,"size":9},{"day":24,"x":48,"y":12,"size":9}]