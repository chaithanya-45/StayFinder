// Example starter JavaScript for disabling form submissions if there are invalid fields
(() => {
  'use strict'

  // Fetch all the forms we want to apply custom Bootstrap validation styles to
  const forms = document.querySelectorAll('.needs-validation')

  // Loop over them and prevent submission
  Array.from(forms).forEach(form => {
    form.addEventListener('submit', event => {
      if (!form.checkValidity()) {
        event.preventDefault()
        event.stopPropagation()
      }

      form.classList.add('was-validated')
    }, false)
  })
})()

const categoryStrip = document.querySelector('#filters');

if (categoryStrip) {
  const leftArrow = document.querySelector('.filter-scroll-left');
  const rightArrow = document.querySelector('.filter-scroll-right');

  const updateCategoryArrows = () => {
    const maxScroll = categoryStrip.scrollWidth - categoryStrip.clientWidth;
    leftArrow.disabled = categoryStrip.scrollLeft <= 1;
    rightArrow.disabled = categoryStrip.scrollLeft >= maxScroll - 1;
  };

  leftArrow.addEventListener('click', () => {
    categoryStrip.scrollBy({
      left: -categoryStrip.clientWidth * 0.75,
      behavior: 'smooth'
    });
  });

  rightArrow.addEventListener('click', () => {
    categoryStrip.scrollBy({
      left: categoryStrip.clientWidth * 0.75,
      behavior: 'smooth'
    });
  });

  categoryStrip.addEventListener('scroll', updateCategoryArrows, { passive: true });
  window.addEventListener('resize', updateCategoryArrows);
  updateCategoryArrows();
}

const taxSwitch = document.querySelector('#flexSwitchCheckDefault');

if (taxSwitch) {
  taxSwitch.addEventListener('change', () => {
    document.querySelectorAll('.listing-price').forEach((priceElement) => {
      if (priceElement.dataset.price === '') {
        return;
      }

      const basePrice = Number(priceElement.dataset.price);

      if (!Number.isFinite(basePrice)) {
        return;
      }

      const displayedPrice = taxSwitch.checked
        ? Math.round(basePrice * 1.18)
        : basePrice;

      priceElement.innerHTML =
        `&#8377;${displayedPrice.toLocaleString('en-IN')}/night`;
    });
  });
}