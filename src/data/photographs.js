import sizes from './photoSizes.json'

// The first six frames form the opening spread. Keep the rest in viewing order.
const frames = [
  ['2e0fd3c8d0ae', 'Through the arches', 'A figure on a checkered floor framed by carved stone arches'],
  ['6e31e9ecf6a3', 'Last light', 'The sun caught between two dark stems in a hazy sky'],
  ['e48c0bc2717b', 'Street corner', 'A streetlamp, red signposts and busy shops at twilight'],
  ['82739fc13686', 'Wingspan', 'A white goose spreading its wings on the edge of a pond'],
  ['854b49bff219', '23:09', 'A black-and-white railway platform receding past a digital clock'],
  ['6015bf0c6154', 'After dark', 'An illuminated fountain arching over a garden at night'],
  ['a978dee34307', 'Blue hour', 'Lamps glowing under columns on either side of a wedge of blue sky'],
  ['4b815465b7ed', 'Evening façade', 'A carved circular relief above columns lit by warm light'],
  ['69e04db74e63', 'End of the lane', 'Buildings lining a narrow street at twilight'],
  ['99a2f7e66c3a', 'Carved in stone', 'A black-and-white view through a small pavilion with carved pillars'],
  ['1b5c2c15714c', 'The long corridor', 'A row of scalloped arches and hanging lamps in an ornate corridor'],
  ['a0667ec47d10', 'Overhead', 'A circular ceiling decorated with intricate floral patterns'],
  ['6ad7bf6b9038', 'In the shrine', 'A brightly lit shrine viewed through a dark opening'],
  ['c39cfd31aa0d', 'Looking up', 'A low-angle view of pillars and a tower beneath broken clouds'],
  ['1c480ce0b2b1', 'On the terrace', 'A person leaning against a red stone balustrade beneath blue sky'],
  ['9128d6f18c37', 'Rose sandstone', 'A tree covering part of a long pink façade with arched windows'],
  ['73f5ff354a5e', 'Above the treetops', 'Pink temple spires behind a canopy of green leaves'],
  ['0d5a16cc5c4d', 'Two birds', 'Birds in a pale sky above treetops and a pink temple'],
  ['95aeb0f68665', 'Across the lawn', 'A domed stone building beyond a lawn and clipped shrubs'],
  ['0e81218c9019', 'Framed in green', 'A person looking out through an archway at sunlit trees'],
  ['85a4a2c3aa17', 'Storm light', 'Sunlight breaking through grey clouds above a domed monument'],
  ['6c987eb80d9e', 'Along the ridge', 'A narrow wall winding up a rocky hill under streaks of cloud'],
  ['4e4583eae4a9', 'Hillside in bloom', 'Pink flowers on a hill above a row of buildings and gardens'],
  ['b4ff7983db3b', 'A little farther right', 'A terrace overlooking a garden and a wooded hillside'],
  ['4b6bb3d97095', 'Overcast', 'Bare twigs above a distant range of hills under grey clouds'],
  ['ade4caf2220a', 'By the water', 'White geese gathered along the bank of a shaded pond'],
  ['08b9dd632cbb', 'A quiet bank', 'A white bird at the water’s edge beneath drooping palm fronds'],
  ['c319e106aec5', 'White blossoms', 'White flower clusters reaching into a cloudy sky'],
  ['8a86faaa9906', 'Blossoms in blue', 'Flowering branches against a patch of bright blue sky'],
  ['eb0ea091c102', 'Pink in the shade', 'Small pink flowers scattered across deep green foliage'],
  ['9ce9fca54363', 'Pressed petals', 'Dried roses and tiny white flowers on a lined page'],
  ['c7a70a8abc87', 'Two seasons', 'A green and brown leaf resting on ridged paving'],
  ['c68b8dc71288', 'Change of season', 'A tree with sparse yellow leaves against a clear blue sky'],
  ['56682c2a3fce', 'A streak of red', 'Red flowers climbing through branches against a clear sky'],
  ['20113e94e4e4', 'Canopy', 'Light filtering through an opening in a dark canopy of leaves'],
  ['511eee94bb3f', 'Between branches', 'A streetlamp framed by two trees at dusk'],
  ['e1d3f135ed83', 'Green light', 'Traffic signals below wispy clouds and overhanging leaves'],
  ['b64e0ed37444', 'Across the wires', 'A pink temple spire below overhead cables and tree branches'],
  ['48347c758819', 'Sunset spire', 'The setting sun behind a temple tower and silhouetted leaves'],
  ['2bf29d6db66d', 'Twin towers', 'A pair of pink towers under power lines and clouds'],
  ['adf39344b63d', 'Afternoon traffic', 'Auto rickshaws and cars on a sunny tree-lined street'],
  ['3fee992d1f15', 'Open road', 'A broad street beside a white colonnade beneath blue clouds'],
  ['013678726a23', 'Gilt edge', 'The setting sun catching the top edge of a modern office building'],
  ['1a538fd39865', 'Crossing', 'Traffic approaching the tall centre pylon of a bridge'],
  ['cf4ed5235f57', 'At the lights', 'A low sun beside a traffic light beneath a flyover'],
  ['e5dc481306b4', 'Passing freight', 'A blue freight wagon seen from a station platform'],
  ['63f64a1423d3', 'Window seat', 'The view through a train window with the carriage lights reflected in it'],
  ['81ceb8f8c797', 'Blue clock', 'A station clock and signs reflected on the polished floor of an empty concourse'],
  ['8d2294bb1f88', 'Under the flyover', 'Streetlights and a flyover beneath a darkening sky'],
  ['d36f8c271854', 'Signal tower', 'A rooftop antenna silhouetted against a pale sky'],
  ['dbd2c6d0d020', 'Rooftop glow', 'A warm band of sunset light above a dark roofline'],
  ['7fab38caf630', 'Distant lights', 'A thin line of lights along the horizon at twilight'],
  ['a36424bd28a9', 'Garden paths', 'Curving paths and a fountain beneath a sweeping bank of clouds'],
  ['f9febc2ed7ae', 'Fine spray', 'Jets of water silhouetted against a hillside in fading light'],
  ['f99c5ef3fbca', 'The last visitor', 'A person beside a fountain at sunset'],
  ['54b774d1fccf', 'Through the leaves', 'An illuminated fountain between two trees at dusk'],
  ['40dd10f40be4', 'Latticework', 'A monochrome view of a doorway and a patterned wall'],
  ['2a73848213cd', 'At the market', 'A red shop sign glowing beneath a tree at dusk'],
  ['29e4971f86a2', 'Night shift', 'A green sign above a patterned building façade at night'],
  ['047206f6daca', 'White lines', 'A black-and-white photograph of an illuminated tower and arches'],
  ['87370523709c', 'Floodlit', 'A beam of light cutting through the night above a lone palm'],
  ['6251fd5c4678', 'Still burning', 'Glowing red coals surrounding a split log'],
  ['7063c677caff', 'Moonrise', 'A bright moon surrounded by a black sky'],
]

export const photographs = frames.map(([id, title, alt]) => {
  const path = '/photography/' + id
  const [[small], [medium], [width, height]] = sizes[id]
  const thumb = path + '-thumb.webp'
  const preview = path + '-preview.webp'
  const full = path + '-full.webp'
  const previewSet = thumb + ' ' + small + 'w, ' + preview + ' ' + medium + 'w'
  return { id, title, alt, width, height, thumb, preview, full, previewSet }
})
