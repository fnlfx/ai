# Props and styles by element type

Generated from `kit/prototype.schema.json` by `scripts/gen-props.mjs`; do not edit by hand.
Use it to find which key controls something; look at an existing element of the same type for real values.

A trailing `!` = required; the upload is refused without it. A required style group needs its `!` keys (`{}` when it
has none); the other keys of a group are optional (unset = theme default).

Value shapes: `color` = `{ "value": "#rrggbb", "unit": "hex" }`; `len(px|%)` = `{ "value": 16, "unit": "px" }`;
`font` = `{ "value": "Inter", "unit": "google" }`; `=x` = `{ "value": x }`; `action` = see `logic.md`;
`visibility` = `{ "type": "const", "value": true }` or a rule (see `logic.md`). A style value is such an object, never
a bare string or number: `{ "value": 700 }`, `{ "unit": "px", "value": 12 }`; Timer `duration` = `{ "value": 10, "unit": "m" }`.
`SHADOW` = shadowOffsetX:len, shadowOffsetY:len, shadowBlurRadius:len, shadowSpreadRadius:len, shadowColor:color.
`FONT` = fontFamily:font, fontSize:len(px|em), fontWeight:="inherit" or number.
`PAD` = paddingHorizontal:len, paddingVertical:len.
`BOX` = borderWidth:len, borderRadius:len, borderColor:color, backgroundColor:color.

## Screen

- `props`: type:default|auth|checkout|finish|paywall|upsell, header!:{back:boolean, counter:boolean, progressBar:boolean, title:string, image:string, alt:string, imagePos:left|right}, autoNavigation!:{enabled:boolean, delay:number}
- `styles`:
  - `container!`: alignItems:=left|center|right, backgroundImage:{value:string, repeat:no-repeat|repeat|repeat-x|repeat-y, position:center|top|bottom|left|right, size:auto|cover|contain}, backgroundVideo:{url:string, position:center|top|bottom, size:auto|cover|contain}, backgroundColor:color, paddingBottom:len, paddingHorizontal:len, paddingTop:len
  - `progressBar`: textColor:color, titleFontFamily:font, titleFontSize:len(px|em), titleFontWeight:="inherit" or number, lineColor:color, lineBgColor:color, lineHeight:len, logoSize:len, backColor:color, counterCurrentColor:color, counterSeparatorColor:color, counterTotalColor:color

## Elements

Every element: `{ id, type, customId?, visibility?, props, styles }`.
BASE element `styles.container` keys: spacingTop:len, spacingBottom:len, spacingHorizontal:len, BOX, PAD, SHADOW, position:=fixed|static|float|sticky, bottom:len, top:len, width:len, height:len, align:=left|center|right

### Button

- `props`: text!:string, action:action, fixed:boolean
- `styles`:
  - `container!`: BASE
  - `button!`: width:len, BOX, PAD, color:color, FONT, lineHeight:len, textAlign:=left|center|right, effect:none|pulse, animationDuration:len, animationEasing:string, pulseShadowColor:color, pulseShadowSize:len, pulseButtonGrow:len

### Timer

- `props`: type!:text|button|composite, duration!:len(s|m|h), persistent!:boolean, skipWhilePaymentInFlight:boolean, synchronizedCountdown:boolean, text:string, buttonText:string, clickAction:action, completeAction:action
- `styles`:
  - `container!`: BASE
  - `button!`: BOX, width:len, height:len, PAD, textAlign:=left|center|right, FONT, lineHeight:len, color:color
  - `text!`: color:color, FONT, lineHeight:len, textAlign:=left|center|right
  - `countdown!`: same keys as Timer.text

### Input

- `props`: type!:text|email|number|phone|password, placeholder:string, label:string, required:boolean, transform:uppercase|lowercase|capitalize-words|capitalize-sentences, validations:[{type,options}], min:number, max:number, provider:firebase|supabase, validate:boolean, blockNavigateIfAuthFailed:boolean, emailAutocomplete:boolean, consent:{enabled:boolean, value:boolean, text:string}
- `styles`:
  - `container!`: BASE
  - `input!`: width:len, height:len, PAD, BOX, invalidColor:color, invalidBorderColor:color, invalidBackgroundColor:color, focusBorderColor:color, focusBackgroundColor:color, color:color, FONT, lineHeight:len, textAlign:=left|center|right
  - `placeholder!`: color:color
  - `errorText`: color:color, FONT
  - `consentCheckbox`: borderColor:color, backgroundColor:color, activeBorderColor:color, activeBackgroundColor:color
  - `consentText`: same keys as Input.errorText

### Options

- `props`: layout:list|image-tiles, columns:number, multi:boolean, checkboxes:boolean, maxSelect:number, randomizeOrder:boolean, required:boolean, defaultValue:string, action:action, options!:[{id,text,description,value,image,rightImage,deselectOthers,selectAll,visible}], displayOrder:[string]
- `styles`:
  - `container!`: BASE + verticalGap:len, horizontalGap:len
  - `option!`: height:len, BOX, align:=left|center|right, PAD, color:color, FONT, activeBgColor:color, activeBorderColor:color, activeTextColor:color
  - `image`: borderRadius:len, cover:boolean, height:len

### Container

- `props`: orientation!:vertical|horizontal
- `styles`:
  - `container!`: BASE + gap:len, columnSizes:[number], vAlign:=start|center|end|stretch, hAlign:=start|center|end|stretch

### Plan

- `props`: title!:string, badge:string, offerBadge:string, price:string, oldPrice:string, currency!:string, priceBlock:{price:string, oldPrice:string, label:string, period:day|week|month|year, oldPricePosition:top|left}, checkout:string, billing:{pricePoint:string, price:any, mainPrice:full|trial|day|week|month, label:string, oldPrice:{mode,text,base,operator,value,rounding}}, radiobutton!:boolean, clickAction:action
- `styles`:
  - `container!`: BASE
  - `plan!`: width:len, height:len, BOX, paddingTop:len, paddingBottom:len, PAD, marginHorizontal:len, marginVertical:len, SHADOW, color:color, textAlign:=left|center|right, FONT, lineHeight:len, textDecoration:=none|underline|overline|line-through|inherit, primaryColor:color, textColor:color, numericFontFamily:font, titleFontSize:len(px|em), titleFontWeight:="inherit" or number, titleFontFamily:font, priceFontSize:len(px|em), priceFontWeight:="inherit" or number
  - `activePlan!`: backgroundColor:color, borderColor:color, textColor:color
  - `badge`: color:color, textAlign:=left|center|right, FONT, lineHeight:len, textDecoration:=none|underline|overline|line-through|inherit, fullWidth:boolean, align:left|center|right, textColor:color, backgroundColor:color
  - `priceBlock`: color:color, textAlign:=left|center|right, FONT, lineHeight:len, textDecoration:=none|underline|overline|line-through|inherit, smallFractions:boolean, backgroundType:shape|none, wrapOldPrice:boolean, backgroundColor:color, digitsFontSize:len(px|em), digitsFontWeight:="inherit" or number, oldPriceFontSize:len(px|em), oldPriceFontWeight:="inherit" or number, labelFontSize:len(px|em), labelFontWeight:="inherit" or number, labelFontFamily:font
  - `activePriceBlock`: color:color, textAlign:=left|center|right, FONT, lineHeight:len, textDecoration:=none|underline|overline|line-through|inherit, backgroundColor:color, labelFontSize:len(px|em), labelFontWeight:="inherit" or number, labelFontFamily:font
  - `radiobutton`: color:color, activeColor:color, size:len
  - `offerBadge`: width:len, height:len, BOX, paddingTop:len, paddingBottom:len, PAD, marginHorizontal:len, marginVertical:len, SHADOW, textColor:color, activeTextColor:color, activeBackgroundColor:color, activeBorderColor:color, fontSize:len(px|em), fontWeight:="inherit" or number

### Plans

- `props`: defaultPlan:string, required:boolean, expandLabel:string, billing:boolean
- `styles`:
  - `container!`: BASE + gap:len
  - `plan!`: same keys as Plan.plan
  - `activePlan!`: same keys as Plan.activePlan
  - `badge`: same keys as Plan.badge
  - `priceBlock`: same keys as Plan.priceBlock
  - `activePriceBlock`: same keys as Plan.activePriceBlock
  - `radiobutton`: same keys as Plan.radiobutton

### Checkout

- `props`: methods!:[object], taxVariables:{exclusiveText:string, inclusiveText:string, fallbackText:string}, providers:{stripe,primer,paddle,paypal,solidgate,fastspring,zotlo}
- `styles`:
  - `container!`: BASE + accentColor:color
  - `accordion`: gap:len, BOX, color:color, SHADOW, keepStylesWithSingleMethod:boolean
  - `button!`: same keys as Button.button
  - `errors!`: color:color, bgColor:color
  - `couponInput!`: width:len, height:len, PAD, BOX, invalidColor:color, invalidBorderColor:color, invalidBackgroundColor:color, focusBorderColor:color, focusBackgroundColor:color, color:color, FONT, lineHeight:len, textAlign:=left|center|right, buttonTextColor:color

### Text

- `props`: type!:h1|h2|paragraph, content!:string, contentType!:text|html, animation:off|slow|medium|fast|rapid
- `styles`:
  - `container`: BASE
  - `paragraph`: same keys as Timer.text
  - `h1`: same keys as Timer.text
  - `h2`: same keys as Timer.text
  - `h3`: same keys as Timer.text
  - `link`: color:color, fontWeight:="inherit" or number, textDecoration:=none|underline|overline|line-through|inherit

### Image

- `props`: url!:string, alt:string, width:number, height:number
- `styles`:
  - `container`: BASE
  - `image`: opacity:len, align:=left|center|right, borderRadius:len, height:len, width:len, objectFit:=contain|fill|cover

### Video

- `props`: url!:string
- `styles`:
  - `container`: BASE
  - `video`: opacity:len, borderRadius:len, height:len, width:len, objectFit:=contain|fill|cover

### Lottie

- `props`: url!:string, loop:boolean, speed:number, poster:string
- `styles`:
  - `container`: BASE
  - `lottie`: opacity:len, align:=left|center|right, height:len, width:len, objectFit:=contain|fill|cover

### Raw

- `props`: __html!:string, preserveFormatting:boolean
- `styles`:
  - `container!`: BASE

### Spinner

- `props`: (none)
- `styles`:
  - `container!`: BASE
  - `spinner!`: color:color, fill:color, size:len, align:=left|center|right

### Loader

- `props`: type:linear|circular, duration!:len(s|m|h), action:action, progressAction:action, showPercent!:boolean
- `styles`:
  - `container!`: BASE
  - `percentText!`: color:color, fontSize:len(px|em), fontWeight:="inherit" or number
  - `loader!`: colorStart:color, colorEnd:color, colorBg:color, borderRadius:len, height:len, circleWidth:len

### List

- `props`: items!:[{id,text,marker}]
- `styles`:
  - `container`: BASE + rowGap:len, columnGap:len, justify:=start|center|end
  - `value`: color:color, FONT, lineHeight:len
  - `markerContainer`: verticalAlign:=baseline|middle|bottom
  - `markerText`: same keys as List.value
  - `markerImage`: same keys as Image.image

### FAQ

- `props`: showArrow!:boolean, items!:[{id,title,answer,open}]
- `styles`:
  - `container!`: BASE
  - `item!`: borderColor:color, borderWidth:len, paddingVertical:len, gap:len
  - `question!`: same keys as Timer.text
  - `answer!`: color:color, FONT, lineHeight:len, textAlign:=left|center|right, gap:len

### Reviews

- `props`: type:list|carousel, duration:len(s|m|h), reviews!:[{id,title,text,author}]
- `styles`:
  - `container!`: BASE
  - `review!`: color:color, BOX, PAD, textAlign!:=left|center|right

### Popup

- `props`: showClose:boolean, modal:boolean, animation:none|fade|slide
- `styles`:
  - `container!`: BASE + placement:auto|top|center|bottom, backdropColor:color

### Carousel

- `props`: loop:boolean, autoplay:boolean, durationSec:len
- `styles`:
  - `container!`: BASE
  - `slide!`: size!:len, spacing!:len

### Processing

- `props`: action:action, loaders!:[{id,label,duration,doneText,progressAction}]
- `styles`:
  - `container!`: BASE
  - `text!`: same keys as Input.errorText
  - `loaders!`: colorStart:color, colorEnd:color, colorBg:color, borderRadius:len, height:len

### DatePicker

- `props`: inputType!:select|input, format:dd-mm-yyyy|mm-dd-yyyy, required:boolean, min:{value:number, unit:days|months|years, type:"relative"}, max:{value:number, unit:days|months|years, type:"relative"}, placeholders:{day:string, month:string, year:string}
- `styles`:
  - `container!`: BASE
  - `wrapper!`: gap:len
  - `input!`: height:len, BOX, PAD, color:color, FONT, textAlign:=left|center|right, lineHeight:len

### PriceOptions

- `props`: required:boolean, defaultPrice:string, prices!:[{id,customId,text,badge}]
- `styles`:
  - `container!`: BASE + columns:len, gap:len
  - `option!`: height:len, BOX, align:=left|center|right, PAD, color:color, fontSize:len(px|em), fontWeight:="inherit" or number
  - `badge!`: textColor:color, backgroundColor:color
  - `activeOption!`: backgroundColor:color, borderColor:color, color:color

### WalletButton

- `props`: text!:string, configSource:independent|linked, linkedElementId:string, paymentConfig!:object, totalLabel:string, requestEmail:boolean, applePayLabel:plain|continue, fallbackAction!:action, fallbackText!:string
- `styles`:
  - `container!`: BASE
  - `button!`: same keys as Button.button

### OAuthButton

- `props`: provider:firebase|supabase, type!:google|apple|facebook, text:string, icon:string, actions!:{successSignUp:action, successSignIn:action, fail:action}
- `styles`:
  - `container!`: BASE
  - `button!`: same keys as Button.button

### CookieConsent

- `props`: text!:string, fixed:boolean, acceptAllButton:string, rejectAllButton:string, displayRejectAll:boolean, showPreferencesButton:string, savePreferencesButton:string, action:action, items!:[{id,title,description,isNecessary,category}]
- `styles`:
  - `container!`: BASE
  - `body!`: same keys as Timer.text
  - `button`: width:len, BOX, PAD, color:color, FONT, lineHeight:len, textAlign:=left|center|right, effect:none|pulse, animationDuration:len, animationEasing:string, pulseShadowColor:color, pulseShadowSize:len, pulseButtonGrow:len, outlineColor:color
  - `title`: same keys as Timer.text
  - `popup`: background:color

### Authorization

- `props`: providers!:{email:{enabled,id}, facebook:{enabled,id}, google:{enabled,id}, apple:{enabled,id}}, input!:{placeholder:string, transform:string}, required!:boolean
- `styles`:
  - `container!`: BASE
  - `button!`: same keys as Button.button
  - `input!`: same keys as Input.input
  - `placeholder!`: same keys as Input.placeholder

### CustomerCarousel

- `props`: durationSec:number, customers!:[{text}]
- `styles`:
  - `container!`: BASE + gap:len
  - `item`: width:len, height:len, BOX, paddingTop:len, paddingBottom:len, PAD, marginHorizontal:len, marginVertical:len, SHADOW, color:color, textAlign:=left|center|right, FONT, lineHeight:len, textDecoration:=none|underline|overline|line-through|inherit

### Scratch

- `props`: subtitle:string, discount:string, discountMessage:string, action!:action
- `styles`:
  - `container!`: BASE

### Totals

- `props`: checkout!:string, totals!:{product:{text}, total:{text}, next:{text}}
- `styles`:
  - `productGap!`: value!:number, unit:string
  - `productText!`: same keys as Timer.text
  - `productPrice!`: same keys as Timer.text
  - `discountGap!`: same keys as Totals.productGap
  - `discountText!`: same keys as Timer.text
  - `discountPrice!`: same keys as Timer.text
  - `dividerGap!`: same keys as Totals.productGap
  - `dividerColor!`: value:string, unit:"hex"
  - `totalGap!`: same keys as Totals.productGap
  - `totalText!`: same keys as Timer.text
  - `totalPrice!`: same keys as Timer.text
  - `nextGap!`: same keys as Totals.productGap
  - `nextText!`: same keys as Timer.text
  - `nextPrice!`: same keys as Timer.text
  - `trialGap!`: same keys as Totals.productGap
  - `trialText!`: same keys as Timer.text
  - `trialPrice!`: same keys as Timer.text

### Chart

- `props`: lineType!:exp-up|exp-down|log-up|log-down|waves-up|waves-down, leftBadge!:string, rightBadge!:string, x1Label:string, x2Label:string, dateRange:len(day|week|month|year), animationDurationMs:number
- `styles`:
  - `container!`: BASE
  - `chart!`: colorPrimary:color, colorSecondary:color, colorBackground:color, lineWidth:len, gridLinesColor:color, dashWidth:len, leftPointBgColor:color, rightPointBgColor:color
  - `badges!`: color:color, textAlign:=left|center|right, FONT, lineHeight:len, textDecoration:=none|underline|overline|line-through|inherit, width:len, height:len, BOX, paddingTop:len, paddingBottom:len, PAD, marginHorizontal:len, marginVertical:len, SHADOW, leftBadgeColor:color, rightBadgeColor:color, leftBadgeBgColor:color, rightBadgeBgColor:color
  - `xAxis!`: color:color, textAlign:=left|center|right, FONT, lineHeight:len, textDecoration:=none|underline|overline|line-through|inherit, x1LabelColor:color, x2LabelColor:color, xLabelFontSize:len
