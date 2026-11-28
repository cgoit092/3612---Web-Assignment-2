/* Author: Cameron Goit (cgoit092@mtroyal.ca)

    product.js - Single Product view. The product is found in the array already
                 saved in localStorage instead of fetching again.

*/

import { registerAction, registerView } from "../router.js";
import { cloneTemplate, createElement, formatCategory, formatMoney, showProducts, showToast, starText } from "../ui.js";

const RELATED_COUNT = 4;

export function setupProductView(products, cart) {
    const mainImage = document.querySelector("#productImage");
    const thumbs = document.querySelector("#productThumbs");
    const quantityInput = document.querySelector("#productQuantity");
    const addButton = document.querySelector("#addButton");
    const form = document.querySelector("#addToCartForm");

    let current = null;     // the product being displayed right now

    registerView("product", params => {
        current = products.find( product => product.id == params.id );
        if (current) {
            showSummary(current);
            showGallery(current);
            showSpecs(current);
            showReviews(current);
            showRelated(current);
            showTab("specsPanel");
        }
    });

    form.addEventListener("submit", e => {
        e.preventDefault();
        const quantity = Number(quantityInput.value);
        cart.add(current, quantity);
        showToast(`${quantity} × ${current.title} added to your cart`);
    });

    registerAction("show-tab", button => showTab(button.dataset.tab) );

    // make a small image under the main image, the main image
    registerAction("pick-image", button => showMainImage(button.dataset.src) );

    registerAction("zoom-image", () => {
        const fullImage = document.querySelector("#fullImage");
        fullImage.src = mainImage.src;
        fullImage.alt = mainImage.alt;
        document.querySelector("#imageDialog").showModal();
    });


    /* Title, price, tags, stock and description */
    function showSummary(product) {
        const crumbCategory = document.querySelector("#crumbCategory");
        crumbCategory.textContent = formatCategory(product.category);
        crumbCategory.dataset.category = product.category; // makes the breadcrumb link work
        document.querySelector("#crumbTitle").textContent = product.title;

        document.querySelector("#productTitle").textContent = product.title;
        document.querySelector("#productPrice").textContent = formatMoney(product.price);
        document.querySelector("#productSku").textContent = "SKU " + product.sku;
        document.querySelector("#productStars").textContent = starText(product.rating);
        document.querySelector("#productRating").textContent = product.rating + " out of 5";
        document.querySelector("#productDescription").textContent = product.description;

        const tags = document.querySelector("#productTags");
        tags.replaceChildren();
        product.tags.forEach( tag => tags.appendChild (createElement("li", "", tag)) );

        const stock = document.querySelector("#productStock");
        stock.textContent = `${product.availabilityStatus} (${product.stock} available)`;
        stock.className = "stock " + stockClass(product);
    
        quantityInput.value = 1;
        addButton.disabled = product.stock === 0
    }

    /* Picks the CSS class that colours the stock message. */
    function stockClass(product) {
        if (product.stock === 0) {
            return "out-of-stock";
        }
        if (product.availabilityStatus === "Low Stock") {
            return "low-stock";
        }
        return "in-stock";
    }

    /* Images */
    function showGallery(product) {
        mainImage.alt = product.title;
        thumbs.replaceChildren();

        // If there is more than one image, show the others as small pictures
        if (product.images.length > 1) {
            product.images.forEach( (url, index) => {
                const button = createElement("button");
                button.type = "button";
                button.title = "Show image " + (index + 1);
                button.dataset.action = "pick-image";
                button.dataset.src = url;

                const image = createElement("img");
                image.src = url;
                image.alt = "";
                button.appendChild(image);
                thumbs.appendChild(button);
            });
        }
        showMainImage(product.images[0]);  // first image in the array is the main one
    }

    function showMainImage(url) {
        mainImage.src = url;
        thumbs.querySelectorAll("button").forEach( button => {
            button.classList.toggle("active", button.dataset.src === url);
        });
    }


    /* Tabs */
    function showTab(panelId) {
        document.querySelectorAll("#product .tab").forEach( tab => {
            tab.classList.toggle("active", tab.dataset.tab === panelId);
        });
        document.querySelectorAll("#product .tab-panel").forEach( panel => {
            panel.classList.toggle("active", panel.id === panelId);
        });
    }

    function showSpecs(product) {
        const size = product.dimensions;
        const specs = [
            { label: "Brand", value: product.brand },
            { label: "Weight", value: product.weight + " kg" },
            { label: "Dimensions (W × H × D)", value: `${size.width} × ${size.height} × ${size.depth} cm` },
            { label: "Warranty", value: product.warrantyInformation },
            { label: "Shipping", value: product.shippingInformation },
            { label: "Return policy", value: product.returnPolicy }
        ];

        const rows = document.querySelector("#specRows");
        rows.replaceChildren();
        specs
            .filter( spec => spec.value )
            .forEach( spec => {
                const row = createElement("tr");
                row.appendChild(createElement("th", "", spec.label));
                row.appendChild(createElement("td", "", spec.value));
                rows.appendChild(row);
            });
    }


    function showReviews(product) {
        document.querySelector("#reviewsTab").textContent = `Reviews (${product.reviews.length})`;

        const list = document.querySelector("#reviewList");
        list.replaceChildren();
        product.reviews.forEach( review => list.appendChild(createReview(review)) );
    }

    function createReview(review) {
        const article = cloneTemplate("#reviewTemplate");
        article.querySelector("h3").textContent = review.reviewerName;
        article.querySelector("p").textContent = review.comment;

        const stars = article.querySelector(".stars");
        stars.textContent = starText(review.rating);
        stars.title = review.rating + " out of 5";

        const time = article.querySelector("time");
        time.dateTime = review.date;
        time.textContent = new Date(review.date).toLocaleDateString("en-CA", {
            year: "numeric", month: "long", day: "numeric"
        });
        return article;
    }

    function showRelated(product) {
        const related = products
            .filter( other => other.category === product.category && other.id !== product.id )
            .slice(0, RELATED_COUNT);

        showProducts(document.querySelector("#relatedGrid"), related);
        document.querySelector("#relatedSection").classList.toggle("hidden", related.length === 0);
    }

}