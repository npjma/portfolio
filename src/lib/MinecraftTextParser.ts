// import fontMaps from '$lib/fontMaps.json'
import fontWidths from '$lib/fontWidths.json'

// TODO: move into the three js minecraft library?
export default class ParsedMinecraftText {
  text: string
  rawText: string
  parts: TextPart[]

  constructor(text: string) {
    this.text = this.replaceSection(text)
    this.parts = this.parseRawIntoParts(this.text)
    this.rawText = this.removeFormatting(this.text)
  }

  replaceSection(text: string) {
    return text.replace(/§/g, '&')
  }

  removeFormatting(text: string) {
    return text.replace(/&[0-9a-frlonmk]/g, '')
  }

  parseRawIntoParts(text: string): TextPart[] {
    const parts: TextPart[] = []

    const splitByColor = text.split(/(?=&[0-9a-fr])/)
    for (const sameColor of splitByColor) {
      let savedFormatting = new TextPart()
      savedFormatting.color = 'r'
      const match = sameColor.match(/&([0-9a-fr])/)
      if (match) savedFormatting.color = match[1] as color

      const splitByFormat = sameColor.split(/(?=&[klmno])/)
      for (const format of splitByFormat) {
        const newPart = new TextPart()
        newPart.color = savedFormatting.color
        newPart.text = this.removeFormatting(format)
        newPart.bold = format.includes('&l') || savedFormatting.bold
        newPart.italic = format.includes('&o') || savedFormatting.italic
        newPart.underlined = format.includes('&n') || savedFormatting.underlined
        newPart.strikethrough = format.includes('&m') || savedFormatting.strikethrough
        newPart.obfuscated = format.includes('&k') || savedFormatting.obfuscated

        parts.push(newPart)
        savedFormatting = newPart
      }
    }
    return parts
  }
}

const COLORS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f', 'r'] as const
const HEX_TEXT = [
  '#000000', // black
  '#0000AA', // dark_blue
  '#00AA00', // dark_green
  '#00AAAA', // dark_aqua
  '#AA0000', // dark_red
  '#AA00AA', // dark_purple
  '#FFAA00', // gold
  '#AAAAAA', // gray
  '#555555', // dark_gray
  '#5555FF', // blue
  '#55FF55', // green
  '#55FFFF', // aqua
  '#FF5555', // red
  '#FF55FF', // light_purple
  '#FFFF55', // yellow
  '#FFFFFF', // white
  '#FFFFFF' // reset
]

const HEX_SHADOW = [
  '#000000', // black
  '#00002A', // dark_blue
  '#002A00', // dark_green
  '#002A2A', // dark_aqua
  '#2A0000', // dark_red
  '#2A002A', // dark_purple
  '#2A2A00', // gold
  '#2A2A2A', // gray
  '#151515', // dark_gray
  '#15153F', // blue
  '#153F15', // green
  '#153F3F', // aqua
  '#3F1515', // red
  '#3F153F', // light_purple
  '#3F3F15', // yellow
  '#3F3F3F', // white
  '#3F3F3F' // reset
]

type color = (typeof COLORS)[number]

class TextPart {
  public color: color = 'r'
  public bold = false
  public italic = false
  public underlined = false
  public strikethrough = false
  public obfuscated = false
  public text = ''

  constructor() {
    // setInterval(() => this.tick(), 1000 / 20);
  }

  get textColor() {
    return HEX_TEXT[COLORS.indexOf(this.color)]
  }

  get shadowColor() {
    return HEX_SHADOW[COLORS.indexOf(this.color)]
  }

  tick() {
    // if (this.obfuscated) {
    // 	let text = "";
    // 	for (let i = 0; i < this.text.length; i++) {
    // 		text += Math.random() < 0.5 ? "#" : " ";
    // 	}
    // 	this.text = text;
    // }
  }
}

// 	static widths = {
// 		"2": fontWidths.filter((char) => {
// 			return char.width === 2;
// 		}),
// 		"3": fontWidths.filter((char) => {
// 			return char.width === 3;
// 		}),
// 		"4": fontWidths.filter((char) => {
// 			return char.width === 4;
// 		}),
// 		"5": fontWidths.filter((char) => {
// 			return char.width === 5;
// 		}),
// 		"6": fontWidths.filter((char) => {
// 			return char.width === 6;
// 		}),
// 		"7": fontWidths.filter((char) => {
// 			return char.width === 7;
// 		}),
// 		"8": fontWidths.filter((char) => {
// 			return char.width === 8;
// 		})
// 	};

// 	static randomizeObfuscated(textArray) {
// 		for (let i = 0; i < textArray.length; i++) {
// 			const line = textArray[i];
// 			if (line.obfuscated) {
// 				const length = line.text.length;
// 				let text = "";
// 				for (let j = 0; j < length; j++) {
// 					const char = fontWidths.find((char) => {
// 						return char.char === line.text[j];
// 					});
// 					if (char) {
// 						const possible = MCTextParser.widths[char.width];
// 						text += possible[Math.floor(Math.random() * possible.length)].char; // random char of same width
// 					} else {
// 						const possible = MCTextParser.widths["6"];
// 						text += possible[Math.floor(Math.random() * possible.length)].char; // random char of same width
// 					}
// 				}
// 				line.text = text;
// 			}
// 		}
// 		return textArray;
// 		// return text;
// 	}

// 	static replaceWithFont(text, fontMap) {
// 		const formatRegex = /[0-9a-frlonmk]/;
// 		let newText = "";
// 		for (let i = 0; i < text.length; i++) {
// 			let char = text[i];
// 			if (char === "&" && formatRegex.test(text[i + 1])) {
// 				newText += char + text[i + 1];
// 				i++;
// 				continue;
// 			} // skip formatting (skip 2 iterations)
// 			let newChar = char;
// 			for (let j = 0; j < fontMaps.length; j++) {
// 				// go through all font maps so users can swap between fonts
// 				let font = fontMaps[j];
// 				if (fontMap[font.indexOf(char)]) {
// 					newChar = fontMap[font.indexOf(char)];
// 					break;
// 				}
// 			}
// 			newText += newChar;
// 		}
// 		return newText;
// 	}
// }
