import path from "node:path";

export type ShowcasePost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  /** Existing project photo, relative to the repo root. */
  image: string;
  alt: string;
  publishedAt: string;
  featured?: boolean;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  body: string;
};

export const blogImage = (file: string) => path.join(process.cwd(), file);

/**
 * Sample articles for development and previews. Advice is general and written to match how
 * Kitchen Engineering works; review every claim and add real project detail before launch.
 */
export const showcasePosts: ShowcasePost[] = [
  {
    slug: "how-to-plan-a-commercial-kitchen-layout",
    title: "How to plan a commercial kitchen layout that works on a busy night",
    excerpt:
      "A kitchen is judged at 9pm on a Friday. Here is how to lay out stations, walkways and storage so your team keeps moving when the tickets stack up.",
    category: "Planning",
    tags: ["Kitchen design", "Layout", "Restaurants"],
    image: "public/site/setup-drawing.jpg",
    alt: "A commercial kitchen layout drawing with stations and equipment marked out",
    publishedAt: "2026-11-12",
    featured: true,
    seoTitle: "Commercial Kitchen Layout Planning Guide | Kitchen Engineering",
    seoDescription:
      "How to plan a commercial kitchen layout in Pakistan: workflow, station zones, walkway widths, storage and the mistakes that slow a busy line down.",
    focusKeyword: "commercial kitchen layout",
    body: `<p>Most kitchens that struggle do not have a bad chef or a bad menu. They have a bad layout. Cooks cross each other to reach the fridge, plates wait at a pass that is too small, and the dish area sits where deliveries come in. A good <strong>commercial kitchen layout</strong> is drawn around how food moves, not around how much floor you have.</p>
<p>This is the order we plan in when we design a kitchen for a restaurant, café or bakery in Karachi and across Pakistan.</p>
<h2>Start with the menu, not the floor plan</h2>
<p>Write down what you will cook on a normal night and what you will cook on your busiest. A grill-heavy menu needs very different space and ventilation from a bakery or a café that serves cold drinks and sandwiches. Three questions shape everything that follows:</p>
<ul>
<li>How many covers do you serve at peak, and how fast must a ticket leave the pass?</li>
<li>Which dishes are made to order and which are prepared ahead?</li>
<li>What gas, electric and water loads will the equipment need together?</li>
</ul>
<h2>Follow the flow of food</h2>
<p>Food should travel in one direction: <strong>receiving, storage, preparation, cooking, plating, service</strong>, with dirty dishes returning on a separate path. When raw and cooked food cross, you risk contamination and you lose time. Draw the route on paper before you place a single machine.</p>
<h3>Zone the kitchen into stations</h3>
<p>Group equipment by task so a cook rarely has to leave their position.</p>
<ol>
<li><strong>Receiving and dry store</strong> near the back door, away from the hot line.</li>
<li><strong>Cold store and prep</strong> next to each other, so ingredients do not travel far.</li>
<li><strong>The hot line</strong> (ranges, fryers, grills, ovens) under the extraction hood.</li>
<li><strong>The pass</strong> where plates are checked and handed to service.</li>
<li><strong>Dishwashing</strong> close to service but out of the cooks' path.</li>
</ol>
<h2>Leave room to walk and to work</h2>
<p>Aisles that look generous on a drawing feel tight once there are people in them. Aim for walkways of about 1.1 to 1.2 metres between the main stations, and more where staff pass with hot pans. Keep a clear route to the exit and never block a fire exit with storage.</p>
<blockquote>If two cooks must pass each other more than a few times a service, the layout needs to change, not the cooks.</blockquote>
<h2>Plan services before you build</h2>
<p>Ventilation, gas lines, drainage and power are cheap to place on paper and expensive to move later. Decide where the hood, gas isolation valve, floor drains and electrical panels go at the design stage. See how this works in our <a href="/services/commercial-kitchen-setup">commercial kitchen setup process</a>.</p>
<h2>Common mistakes we fix</h2>
<ul>
<li>A dish area that opens straight onto the pass.</li>
<li>Too little prep space, so cooks prepare on the line.</li>
<li>A hood that is shorter than the cooking line below it.</li>
<li>No room to clean behind and under equipment.</li>
<li>Stock and chemicals stored in the same room.</li>
</ul>
<h2>Get the layout drawn before you buy equipment</h2>
<p>When the drawing comes first, you buy only what fits the plan. Send us your floor plan or even a rough sketch and we will return a layout with equipment placement and service points. <a href="/contact">Contact us</a> or browse the <a href="/products">equipment catalogue</a> to see what goes where.</p>`,
  },
  {
    slug: "commercial-kitchen-ventilation-and-ducting-guide",
    title: "Commercial kitchen ventilation and ducting: what every owner should know",
    excerpt:
      "Grease, heat and smoke are the real risks in a working kitchen. A short guide to hoods, ducting, fans and filters, and how to tell a proper system from a cheap one.",
    category: "Ventilation",
    tags: ["Ventilation", "Ducting", "Fire safety"],
    image: "public/site/setup-install.jpg",
    alt: "Technicians installing stainless steel extraction ducting in a commercial kitchen",
    publishedAt: "2026-11-05",
    seoTitle: "Commercial Kitchen Ventilation & Ducting Guide | Kitchen Engineering",
    seoDescription:
      "Hoods, ducting, fans and grease filters for commercial kitchens in Pakistan. What a proper ventilation system includes and how to keep it safe and clean.",
    focusKeyword: "commercial kitchen ventilation",
    body: `<p>Ventilation is the part of a kitchen that nobody admires and everybody notices when it fails. A hot, smoky kitchen drives staff out, makes cooking slower and, worse, lets grease build up where it can catch fire. Good <strong>commercial kitchen ventilation</strong> keeps the air clean, the team comfortable and the building safe.</p>
<h2>What a ventilation system includes</h2>
<p>It is more than a hood. A working system is four parts that must be sized together:</p>
<ul>
<li><strong>Extraction hood</strong> that captures heat, steam and grease at the source.</li>
<li><strong>Grease filters</strong> that catch fat before it reaches the duct. They should be removable for cleaning.</li>
<li><strong>Ducting</strong> that carries the air out, built tight and sloped so grease cannot pool.</li>
<li><strong>Exhaust fan</strong> sized for the air volume the hood needs.</li>
</ul>
<h2>Fresh air has to come back in</h2>
<p>A kitchen that only extracts air runs at negative pressure. Doors pull shut, flames flicker and the fan struggles. Replacement (make-up) air should enter the kitchen as quietly and as close to the hood as practical, so what leaves is replaced.</p>
<h2>Materials that last</h2>
<p>Hoods and ducting in a kitchen live in heat and grease, so material matters. Stainless steel in a suitable gauge resists corrosion and cleans well. Galvanised iron can suit longer duct runs outside the cooking zone. Joints should be sealed and welded where grease can reach them, and access panels fitted so the duct can be cleaned.</p>
<h2>Size it for the equipment, not the room</h2>
<p>The correct airflow depends on what is cooking below: a char grill and a deep fryer need far more extraction than a row of toasters. An undersized system leaves grease on walls and ceilings; an oversized one wastes power and pulls heat out of your dining room. We calculate against the real equipment list.</p>
<h2>Keep it clean and keep it safe</h2>
<ol>
<li>Wash grease filters on a fixed schedule, often weekly in a busy kitchen.</li>
<li>Have hood and ducting professionally cleaned at regular intervals.</li>
<li>Keep a log of when each clean was done.</li>
<li>Know where your gas isolation valve is and train every shift to use it.</li>
</ol>
<h2>Signs your system needs attention</h2>
<ul>
<li>Smoke lingering at the line even with the fan on.</li>
<li>Grease dripping from the hood or visible in the duct.</li>
<li>Unusual vibration or noise from the fan.</li>
<li>Staff complaining of heat that was not there before.</li>
</ul>
<h2>Plan it from the start</h2>
<p>Ventilation is cheapest when it is designed with the kitchen, not added after. Our team surveys the site, designs the hood and duct route, fabricates in our workshop and installs it. Read about our <a href="/services/commercial-kitchen-setup">complete kitchen setup service</a>, or <a href="/contact">talk to us</a> about an existing kitchen that needs fixing.</p>`,
  },
  {
    slug: "choosing-equipment-for-a-new-cafe-in-karachi",
    title: "Choosing equipment for a new café in Karachi: a buyer's checklist",
    excerpt:
      "Coffee machine, grinder, oven, blender, fridge. Before you pay for anything, here is how to match equipment to your menu, your power supply and your budget.",
    category: "Equipment",
    tags: ["Cafés", "Coffee machines", "Buying guide"],
    image: "public/site/kitchen-bakery.jpg",
    alt: "A café and bakery kitchen with commercial ovens and a display counter",
    publishedAt: "2026-10-22",
    seoTitle: "New Café Equipment Checklist for Karachi | Kitchen Engineering",
    seoDescription:
      "What to buy, in what order, when opening a café in Karachi: espresso machines, grinders, ovens, blenders and fridges, matched to your menu and power supply.",
    focusKeyword: "café equipment Karachi",
    body: `<p>Opening a café is exciting, and the equipment list is where excitement turns into spending. Buy the wrong espresso machine or an oven that does not suit your menu and you will feel it every day. This checklist is how we help new owners buy <strong>café equipment in Karachi</strong> without overpaying or under-buying.</p>
<h2>Begin with the menu</h2>
<p>List every item you plan to serve. A drinks-led café needs a strong espresso set-up, blenders and ice. A café with food needs an oven, a toaster or panini grill, and a way to hold and display baked goods. Equipment follows the menu, never the other way round.</p>
<h2>The core list</h2>
<h3>For drinks</h3>
<ul>
<li><strong>Espresso machine</strong> with enough groups for your busiest hour. One group is slow for a street-front café.</li>
<li><strong>Grinder</strong>, ideally on demand, since stale grounds ruin good beans.</li>
<li><strong>Blenders and slush machines</strong> for cold drinks, sized for the volume you expect in summer.</li>
<li><strong>Ice maker and under-counter fridges</strong> within arm's reach of the bar.</li>
</ul>
<h3>For food</h3>
<ul>
<li><strong>Deck or convection oven</strong> for pastries, bread and baked dishes.</li>
<li><strong>Toasters and panini grills</strong> for fast sandwiches.</li>
<li><strong>Waffle and donut machines</strong> if dessert is part of your hook.</li>
<li><strong>Display fridge or counter</strong> that shows the product and keeps it safe.</li>
</ul>
<h2>Check your power first</h2>
<p>Many shops in Karachi have limited supply. An espresso machine, oven and fridges running together can overload a circuit. Tell us your available load early; we match single-phase or three-phase equipment to what you have and flag if the supply needs upgrading.</p>
<h2>Think about the whole life of a machine</h2>
<ol>
<li>Is it commercial grade, built for all-day use?</li>
<li>Are spare parts and servicing available locally?</li>
<li>Does it come with training for your staff?</li>
<li>How easy is it to clean at closing time?</li>
</ol>
<h2>Do not skip the small things</h2>
<p>Stainless steel prep tables, sinks, shelving and a proper hand-wash basin are what make a café feel professional, and what inspectors check. Budget for them from day one.</p>
<h2>Get a quote that covers everything</h2>
<p>Send us your menu and floor size and we will propose a full equipment list with prices in PKR, delivery across Pakistan and installation. Browse the <a href="/products">catalogue</a> or <a href="/contact">request a quote</a>.</p>`,
  },
  {
    slug: "stainless-steel-kitchen-fabrication-what-to-ask",
    title: "Custom stainless steel kitchen fabrication: seven questions to ask before you order",
    excerpt:
      "Work tables, hoods, sinks, counters and shelving made to your measurements. What separates fabrication that lasts a decade from fabrication that dents in a year.",
    category: "Fabrication",
    tags: ["Stainless steel", "Custom fabrication", "Hoods"],
    image: "public/site/setup-fabrication.jpg",
    alt: "A welder fabricating a stainless steel work table in a workshop",
    publishedAt: "2026-10-08",
    seoTitle: "Stainless Steel Kitchen Fabrication: 7 Questions | Kitchen Engineering",
    seoDescription:
      "Ordering custom stainless steel kitchen counters, hoods and sinks in Pakistan? Seven questions on grade, gauge, welding and finish to ask any fabricator first.",
    focusKeyword: "stainless steel kitchen fabrication",
    body: `<p>Standard equipment will not fit every kitchen. Odd corners, low ceilings and one-of-a-kind workflows are why <strong>custom stainless steel kitchen fabrication</strong> exists. Done well, a fabricated counter or hood fits the room exactly and outlasts the business. Done badly, it sags, rusts at the welds and cannot be cleaned.</p>
<p>These are the questions we are happy to be asked, and the ones you should put to any fabricator.</p>
<h2>1. Which grade of stainless steel?</h2>
<p>Kitchens normally use grade 304 for work surfaces and food contact areas because it resists corrosion and stands up to cleaning chemicals. Ask for the grade in writing and, if it matters to you, ask to see the supplier's paperwork.</p>
<h2>2. What gauge is the sheet?</h2>
<p>Thicker steel is stiffer and quieter. Work tops and hoods in a busy kitchen are commonly made in 16 or 18 gauge; thinner sheet flexes and dents. The gauge should match the job, not the lowest price.</p>
<h2>3. How are the joints made?</h2>
<p>Continuous welds that are ground smooth leave nowhere for grease and bacteria to hide. Spot welds and gaps do. Run your hand along the seams: they should feel like one piece.</p>
<h2>4. Does the design suit cleaning?</h2>
<ul>
<li>Coved (rounded) corners instead of sharp ones.</li>
<li>Backsplashes with a lip so liquid runs forward, not behind the table.</li>
<li>Legs with adjustable feet and enough clearance to clean underneath.</li>
</ul>
<h2>5. Will it be measured on site?</h2>
<p>Walls are rarely straight. A fabricator who measures on site, drawing the room rather than trusting a sketch, avoids gaps and re-work. We survey every project before we cut metal.</p>
<h2>6. Who installs it?</h2>
<p>A well-made counter fitted badly still looks wrong. Check that fabrication and installation are done by the same team, so one company answers for the finished result.</p>
<h2>7. What is covered afterwards?</h2>
<p>Ask what happens if a weld cracks or a panel warps, and in what time frame it will be fixed. A confident fabricator puts the answer on the quote.</p>
<h2>From drawing to handover</h2>
<p>Our workshop fabricates hoods, counters, sinks, shelving and bespoke pieces to your drawings, then installs them and hands over a working kitchen. See finished kitchens in our <a href="/case-studies">case studies</a> or <a href="/contact">send us your measurements</a> for a quote.</p>`,
  },
  {
    slug: "commercial-kitchen-maintenance-checklist",
    title: "A commercial kitchen maintenance checklist that prevents breakdowns",
    excerpt:
      "Most breakdowns announce themselves weeks early. A daily, weekly and monthly routine that keeps ovens, fryers, ventilation and refrigeration running.",
    category: "Maintenance",
    tags: ["Maintenance", "Repairs", "Safety"],
    image: "public/site/kitchen-handover.jpg",
    alt: "A finished commercial kitchen ready for service after handover",
    publishedAt: "2026-09-24",
    seoTitle: "Commercial Kitchen Maintenance Checklist | Kitchen Engineering",
    seoDescription:
      "A practical daily, weekly and monthly maintenance checklist for commercial kitchens: ovens, fryers, extraction, refrigeration and gas safety. Prevent costly breakdowns.",
    focusKeyword: "commercial kitchen maintenance",
    body: `<p>A kitchen rarely breaks down on a quiet Tuesday. It breaks down when the dining room is full. The good news is that most failures give warning signs, and a simple routine catches them. Here is the <strong>commercial kitchen maintenance</strong> checklist we recommend to our customers.</p>
<h2>Every day</h2>
<ul>
<li>Clean surfaces, grills and flat tops at closing, while still warm.</li>
<li>Empty and wipe fryer oil traps; filter or change oil on schedule.</li>
<li>Check that fridge and freezer temperatures read correctly and doors seal.</li>
<li>Look and listen: odd noises or smells are early warnings.</li>
</ul>
<h2>Every week</h2>
<ol>
<li>Remove and wash grease filters from the extraction hood.</li>
<li>Descale espresso machines and clean grinder burrs.</li>
<li>Clean fridge door gaskets and condenser coils where accessible.</li>
<li>Check that burner flames are steady and blue, not yellow or lifting.</li>
</ol>
<h2>Every month</h2>
<ul>
<li>Inspect gas hoses, connections and isolation valves for wear.</li>
<li>Test oven doors, hinges and thermostats against a separate thermometer.</li>
<li>Check drains and grease traps so they do not back up.</li>
<li>Tighten loose fittings and look for leaks around sinks and dishwashers.</li>
</ul>
<h2>Every year</h2>
<p>Book a professional deep clean of the full ventilation and ducting system, and a service of the ovens, fryers, refrigeration and dishwashers. Grease inside ducting is the hidden fire risk, and only a proper clean removes it.</p>
<h2>Keep a simple log</h2>
<p>A sheet on the wall where staff tick off each task is enough. A log shows what was done and when, helps new staff follow the routine and makes repairs easier to diagnose because you know what changed.</p>
<h2>When to call for help</h2>
<p>Do not wait for a total failure. Call a technician when you notice uneven cooking, a machine that trips the power, gas that smells, or ice that stops forming. A short visit costs far less than a service night lost.</p>
<h2>We look after what we install</h2>
<p>Kitchen Engineering handles repairs and scheduled maintenance for equipment and ventilation, including systems we did not build. <a href="/contact">Message us</a> to set up a maintenance plan for your kitchen.</p>`,
  },
];
