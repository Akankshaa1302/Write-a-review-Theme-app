document.addEventListener("DOMContentLoaded", () => {
    const { createApp, ref, computed, onMounted } = Vue;
  
    const app = createApp({
      setup() {
        // Constants
        const baseURL = 'https://api-v2.shipturtle.com/api/'
        
        // Dialog State
        const visible = ref(false)
        // Form fields
        const formFields = ref({
          email: "",
          first_name: "",
          surname: "",
          company: "",
          street: "",
          number: "",
          zip: "",
          place: "",
          country: null,
          phone: "",
          reference: "",
          send_to_another: false,
          orderNotes: "",
          shipping: "pickup",
          collection_time: null,
          return_time: null,
          termsAccepted: false
        })
  
        // Countries state
        const countries = ref([])
        const countriesLoaded = ref(true)
  
        // Product and pricing
        const quantity = ref(1)
        const currency = ref(window.requestQuoteGlobals.currency)
        const productPrice = computed(() => window.requestQuoteGlobals.productPrice * quantity.value)
        const tax = computed(() => productPrice.value * 0.21)
        const totalAmount = computed(() => productPrice.value + tax.value)
  
        // Form state
        const formState = {
          error: ref(false),
          errorMessage: ref(null),
          requestingQuote: ref(false)
        }
  
        const resetForm = () => {
          Object.keys(formFields.value).forEach(key => {
            if (key === 'country') {
              formFields.value[key] = "Netherlands"
            } else {
              formFields.value[key] = typeof formFields.value[key] === 'boolean' ? false : ""
            }
          })
  
          formState.error.value = false
          formState.errorMessage.value = null
          formState.requestingQuote.value = false
        }
  
        const formatCurrency = (amount) => {
          if (currency.value === "INR") {
            return `Rs. ${amount.toFixed(2)}`
          }
          return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency.value,
          }).format(amount)
        }
  
        const fetchCountries = async () => {
          countriesLoaded.value = true
          try {
            const response = await fetch(baseURL + "v1/country")
            if (response.status === 200) {
              const data = await response.json()
              countries.value = data.map(item => item.name)
            } else {
              console.error("Error while fetching countries")
            }
          } catch (error) {
            console.error("Error while fetching countries", error)
          }
          countriesLoaded.value = false
        }
  
        const handleCancel = () => {
          visible.value = false
          resetForm()
        }
  
        const validateForm = () => {
          const requiredFields = [
            'email', 'first_name', 'surname', 'street', 
            'number', 'zip', 'place', 'country', 'phone'
          ]
          
          let isValid = true
          isValid = requiredFields.every(field => 
            formFields.value[field]?.trim()) && formFields.value.termsAccepted
          
            
          if (!isValid) {
            formState.error.value = true
            formState.errorMessage.value = "All fields marked with * are required, and you must accept the terms and conditions."
          } else if (quantity.value > variantStock[currentSelectedVariant]) {
            isValid = false
            formState.error.value = true
            formState.errorMessage.value = "Quantity is not available"
          }
  
          return isValid
        }
  
        const submitQuote = async () => {
          if (!validateForm()) return
  
          formState.requestingQuote.value = true
          try {
            const response = await fetch(baseURL + "v2/draft-orders/custom", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                shop_domain: Shopify.shop,
                variant_id: Number(currentSelectedVariant),
                ...Object.keys(formFields.value).reduce((acc, key) => ({
                  ...acc,
                  [key]: formFields.value[key]
                }), {})
              }),
            })
  
            if (response.status === 201) {
              visible.value = false
              formState.errorMessage.value = null
              resetForm()
            } else {
              formState.error.value = true
              formState.errorMessage.value = "Error while submitting offer"
            }
          } catch (error) {
            console.error("Error while submitting offer", error)
            formState.error.value = true
            formState.errorMessage.value = "Error while submitting offer"
          }
          formState.requestingQuote.value = false
        }
  
        onMounted(() => {
          const quantityElement = document.querySelector("quantity-input")
          if (quantityElement) {
            const input = quantityElement.querySelector(".quantity__input")
            if (input) {
              quantity.value = parseInt(input.value) || 1
              input.addEventListener("change", (event) => {
                quantity.value = parseInt(event.target.value) || 1
              })
            }
          }
        })
  
        return {
          formatCurrency,
          countriesLoaded,
          quantity,
          visible,
          formFields,
          countries,
          productPrice,
          tax,
          totalAmount,
          formError: formState.error,
          formErrorMessage: formState.errorMessage,
          requestingForQuote: formState.requestingQuote,
          fetchCountries,
          handleCancel,
          submitQuote,
        }
      },
    })
  
    const Noir = PrimeVue.definePreset(PrimeVue.Themes.Aura, {
      semantic: {
        primary: {
          50: "{zinc.50}",
          100: "{zinc.100}",
          200: "{zinc.200}",
          300: "{zinc.300}",
          400: "{zinc.400}",
          500: "{zinc.500}",
          600: "{zinc.600}",
          700: "{zinc.700}",
          800: "{zinc.800}",
          900: "{zinc.900}",
          950: "{zinc.950}",
        },
        colorScheme: {
          light: {
            primary: {
              color: "{zinc.950}",
              inverseColor: "#ffffff",
              hoverColor: "{zinc.900}",
              activeColor: "{zinc.800}",
            },
            highlight: {
              background: "{zinc.950}",
              focusBackground: "{zinc.700}",
              color: "#ffffff",
              focusColor: "#ffffff",
            },
          },
          dark: {
            primary: {
              color: "{zinc.50}",
              inverseColor: "{zinc.950}",
              hoverColor: "{zinc.100}",
              activeColor: "{zinc.200}",
            },
            highlight: {
              background: "rgba(250, 250, 250, .16)",
              focusBackground: "rgba(250, 250, 250, .24)",
              color: "rgba(255,255,255,.87)",
              focusColor: "rgba(255,255,255,.87)",
            },
          },
        },
      },
    });
  
    app.use(PrimeVue.Config, {
      theme: {
        preset: Noir,
        options: {
          darkModeSelector: false,
        },
      },
    });
  
    app.component("p-button", PrimeVue.Button);
    app.component("p-dialog", PrimeVue.Dialog);
    app.component("p-inputtext", PrimeVue.InputText);
    app.component("p-textarea", PrimeVue.Textarea);
    app.component("p-checkbox", PrimeVue.Checkbox);
    app.component("p-radiobutton", PrimeVue.RadioButton);
    app.component("p-dropdown", PrimeVue.Dropdown);
    app.component("p-datepicker", PrimeVue.DatePicker); 
  
    app.config.compilerOptions.delimiters = ["$%", "%"];
    app.mount("#request-quote");
  });