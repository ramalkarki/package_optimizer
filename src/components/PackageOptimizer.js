import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { optimizePackages } from '../utils/packageUtils';
import './PackageOptimizer.css';

export default function PackageOptimizer() {
  const [selectedItems, setSelectedItems] = useState([]);
  const [packages, setPackages] = useState(null);

  /**
   * Toggle item selection in the cart
   * @param {number} index - Index of product in catalog
   */
  const handleToggleItem = (index) => {
    setSelectedItems(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  /*Process order and create optimized packages*/
  const handlePlaceOrder = () => {
    const items = selectedItems.map(idx => PRODUCTS[idx]);
    const optimizedPackages = optimizePackages(items);
    setPackages(optimizedPackages);
  };

  /*Reset order and clear selections*/
  const handleReset = () => {
    setSelectedItems([]);
    setPackages(null);
  };

  return (
    <div className="container">
      <div className="card">
        <div className="header">
          <Package className="icon" />
          <h1>Package Optimizer</h1>
        </div>
        
        <p className="description">
          Select the products you want to include in your order.
          We’ll automatically group them into packages based on the customs price limits which is $250 and
          the provide you with lowest possible shipping options.
        </p>

        {/* Product Selection List */}
        <div className="section">
          <h2>Available Products</h2>
          <div className="product-list">
            {PRODUCTS.map((product, index) => (
              <label key={index} className="product-item">
                <input
                  type="checkbox"
                  checked={selectedItems.includes(index)}
                  onChange={() => handleToggleItem(index)}
                />
                <span className="product-name">{product.name}</span>
                <span className="product-price">${product.price}</span>
                <span className="product-weight">{product.weight}g</span>
              </label>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="button-group">
          <button
            onClick={handlePlaceOrder}
            disabled={selectedItems.length === 0}
            className="btn btn-primary"
          >
            Place Order ({selectedItems.length} items)
          </button>
          <button onClick={handleReset} className="btn btn-secondary">
            Reset
          </button>
        </div>

        {/* Package Results */}
        {packages && packages.length > 0 && (
          <div className="results">
            <h2>This order has the following packages:</h2>
            
            <div className="packages">
              {packages.map((pkg, index) => (
                <div key={index} className="package">
                  <h3>Package {index + 1}</h3>
                  
                  <div className="package-details">
                    <div>
                      <strong>Items - </strong>
                      {pkg.items.map(item => item.name).join(', ')}
                    </div>
                    
                    <div>
                      <strong>Total weight - </strong>
                      {pkg.totalWeight}g
                    </div>
                    
                    <div>
                      <strong>Total price - </strong>
                      ${pkg.totalPrice}
                    </div>
                    
                    <div>
                      <strong>Courier price - </strong>
                      ${pkg.courierCharge}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="summary">
              <h3>Order Summary</h3>
              <div className="summary-grid">
                <div>
                  <div className="summary-label">Total Packages:</div>
                  <div className="summary-value">{packages.length}</div>
                </div>
                <div>
                  <div className="summary-label">Total Shipping Cost:</div>
                  <div className="summary-value">
                    ${packages.reduce((sum, pkg) => sum + pkg.courierCharge, 0)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Courier Rates Reference */}
        <div className="rates-section">
          <h3>Courier Rates Reference</h3>
          <table className="rates-table">
            <thead>
              <tr>
                <th>Weight Range</th>
                <th>Charge</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>0-200g</td><td>$5</td></tr>
              <tr><td>200-500g</td><td>$10</td></tr>
              <tr><td>500-1000g</td><td>$15</td></tr>
              <tr><td>1000-5000g</td><td>$20</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}