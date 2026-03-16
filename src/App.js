import {Component} from 'react'
import './App.css'

class App extends Component {
  state = {
    isLoading: true,
    menuList: [],
    activeCategoryId: '',
    cartItems: {},
    restaurantName: '',
  }

  componentDidMount() {
    this.getRestaurantData()
  }

  getRestaurantData = async () => {
    const apiUrl =
      'https://apis2.ccbp.in/restaurant-app/restaurant-menu-list-details'
    const response = await fetch(apiUrl)
    if (response.ok) {
      const data = await response.json()
      const restaurantName = data[0].restaurant_name

      // ఇక్కడ మనం Snake Case ని Camel Case లోకి మారుస్తున్నాం
      const updatedData = data[0].table_menu_list.map(eachMenu => ({
        menuCategory: eachMenu.menu_category,
        menuCategoryId: eachMenu.menu_category_id,
        menuCategoryImage: eachMenu.menu_category_image,
        categoryDishes: eachMenu.category_dishes.map(eachDish => ({
          dishId: eachDish.dish_id,
          dishName: eachDish.dish_name,
          dishPrice: eachDish.dish_price,
          dishImage: eachDish.dish_image,
          dishCurrency: eachDish.dish_currency,
          dishCalories: eachDish.dish_calories,
          dishDescription: eachDish.dish_description,
          dishAvailability: eachDish.dish_Availability,
          addonCat: eachDish.addonCat,
        })),
      }))

      this.setState({
        menuList: updatedData,
        restaurantName,
        activeCategoryId: updatedData[0].menuCategoryId,
        isLoading: false,
      })
    }
  }

  onUpdateQuantity = (dishId, value) => {
    this.setState(prevState => {
      const {cartItems} = prevState
      const currentQty = cartItems[dishId] || 0
      const updatedQty = Math.max(0, currentQty + value)
      return {
        cartItems: {...cartItems, [dishId]: updatedQty},
      }
    })
  }

  getCartCount = () => {
    const {cartItems} = this.state
    return Object.values(cartItems).reduce((acc, qty) => acc + qty, 0)
  }

  renderHeader = () => {
    const {restaurantName} = this.state
    return (
      <nav className="nav-header">
        <h1 className="logo">{restaurantName}</h1>
        <div className="cart-section">
          <p className="my-orders">My Orders</p>
          <div className="cart-wrapper">
            <p className="cart-count">{this.getCartCount()}</p>
            <span className="cart-icon">🛒</span>
          </div>
        </div>
      </nav>
    )
  }

  renderTabItem = category => {
    const {activeCategoryId} = this.state
    const {menuCategory, menuCategoryId} = category
    const isActive = activeCategoryId === menuCategoryId

    return (
      <li key={menuCategoryId} className="tab-item">
        <button
          type="button"
          className={`tab-btn ${isActive ? 'active-tab-btn' : ''}`}
          onClick={() => this.setState({activeCategoryId: menuCategoryId})}
        >
          {menuCategory}
        </button>
      </li>
    )
  }

  render() {
    const {isLoading, menuList, activeCategoryId, cartItems} = this.state

    if (isLoading) {
      return (
        <div className="loader-container">
          <div className="loader">Loading...</div>
        </div>
      )
    }

    const activeCategory = menuList.find(
      each => each.menuCategoryId === activeCategoryId,
    )

    return (
      <div className="app-container">
        {this.renderHeader()}

        <ul className="tabs-container">
          {menuList.map(each => this.renderTabItem(each))}
        </ul>

        <ul className="dishes-list">
          {activeCategory.categoryDishes.map(eachDish => {
            const qty = cartItems[eachDish.dishId] || 0
            return (
              <li key={eachDish.dishId} className="dish-item">
                <div className="dish-info">
                  <h1 className="dish-name">{eachDish.dishName}</h1>
                  <p className="dish-price">
                    {eachDish.dishCurrency} {eachDish.dishPrice}
                  </p>
                  <p className="dish-description">{eachDish.dishDescription}</p>
                  {eachDish.dishAvailability ? (
                    <div className="quantity-container">
                      <button
                        type="button"
                        className="ctrl-btn"
                        onClick={() =>
                          this.onUpdateQuantity(eachDish.dishId, -1)
                        }
                      >
                        -
                      </button>
                      <p className="qty-text">{qty}</p>
                      <button
                        type="button"
                        className="ctrl-btn"
                        onClick={() =>
                          this.onUpdateQuantity(eachDish.dishId, 1)
                        }
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <p className="not-available">Not available</p>
                  )}
                  {eachDish.addonCat.length > 0 && (
                    <p className="customization-text">
                      Customizations available
                    </p>
                  )}
                </div>
                <div className="dish-visuals">
                  <p className="calories-text">
                    {eachDish.dishCalories} calories
                  </p>
                  <img
                    src={eachDish.dishImage}
                    alt={eachDish.dishName}
                    className="dish-image"
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }
}

export default App
