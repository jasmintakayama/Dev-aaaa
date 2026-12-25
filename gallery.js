// find the parts of the page
const gallery = document.querySelector('.gallery');
const pictures = Array.from(gallery.querySelectorAll('.gallery-card'));
const filterButtons = document.querySelectorAll('.filter-button');
const sortSelect = document.querySelector('#sort-select');
const emptyMessage = document.querySelector('.gallery-empty');

// show only the pictures in the chosen category
function filterPictures(category) {
    let visibleCount = 0;

    pictures.forEach(picture => {
        const categories = picture.dataset.category.split(' ');
        const matches = category === 'all' || categories.includes(category);
        picture.hidden = !matches;
        if (matches) visibleCount++;
    });

    filterButtons.forEach(button => {
        button.setAttribute('aria-pressed', button.dataset.filter === category);
    });

    emptyMessage.hidden = visibleCount > 0;
}

// turn a card's background color into a number for sorting
function colorPosition(card) {
    const numbers = card.style.backgroundColor.match(/\d+/g);
    if (!numbers) return 2000; // no color yet: very last

    const [red, green, blue] = numbers.map(Number);
    const strongest = Math.max(red, green, blue);
    const weakest = Math.min(red, green, blue);
    const difference = strongest - weakest;

    // almost no color (white, grey, black): after the colors, light to dark
    if (difference < 12) return 1000 - strongest;

    // hue = place on the color wheel, from 0 to 360 degrees
    let hue;
    if (strongest === red) hue = 60 * (green - blue) / difference;
    else if (strongest === green) hue = 60 * (blue - red) / difference + 120;
    else hue = 60 * (red - green) / difference + 240;

    // start the order at pink, so that pink and red stay next to each other
    return (hue + 40 + 360) % 360;
}

// put the pictures in the chosen order
function sortPictures(order) {
    pictures.sort((a, b) => {
        if (order === 'newest') return b.dataset.year - a.dataset.year;
        if (order === 'oldest') return a.dataset.year - b.dataset.year;
        if (order === 'color') return colorPosition(a) - colorPosition(b);
        return a.dataset.title.localeCompare(b.dataset.title);
    });

    pictures.forEach(picture => gallery.append(picture));
}

// react to clicks and to the sort menu
filterButtons.forEach(button => {
    button.addEventListener('click', () => filterPictures(button.dataset.filter));
});
sortSelect.addEventListener('change', () => sortPictures(sortSelect.value));

// starting state when the page opens
filterPictures('all');
sortPictures(sortSelect.value);
// switch between picture and text when a card is clicked
pictures.forEach(picture => {
    const image = picture.querySelector('img');
    const text = picture.querySelector('.card-text');

    picture.addEventListener('click', () => {
        image.hidden = !image.hidden;
        text.hidden = !text.hidden;
    });
});
// Pinterest layout: reserve as many 2px rows as each card is tall, plus a 16px gap
const cardObserver = new ResizeObserver(entries => {
    entries.forEach(entry => {
        const card = entry.target;
        const rows = Math.ceil((card.offsetHeight + 16) / 2);
        card.style.gridRowEnd = 'span ' + rows;
    });
});

pictures.forEach(picture => cardObserver.observe(picture));