// Registers a component unless the tag is already taken, so loading the components twice on one
// page (the /cp/ script and the package both) keeps the first registration instead of throwing.
export const defineElement = (
  tag: string,
  element: CustomElementConstructor,
): void => {
  if (!customElements.get(tag)) {
    customElements.define(tag, element);
  }
};
