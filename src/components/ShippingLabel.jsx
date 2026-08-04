import { useEffect, useMemo, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import { formatCurrency } from '../lib/currency';

const DEFAULT_BRAND = {
  name: 'ABOVEAPPRL',
  address: 'Cebu Pickup Address (Edit this in Admin Settings)',
  phone: 'N/A',
};

function text(value, fallback = '-') {
  const s = String(value ?? '').trim();
  return s || fallback;
}

function getPrimaryShipment(order) {
  return Array.isArray(order?.shipments) ? order.shipments[0] : null;
}

function normalizeReceiver(order) {
  if (order?.receiver) return order.receiver;
  const shipping = order?.shipping_address ?? {};
  return {
    name: order?.full_name ?? shipping.name,
    phone: order?.phone ?? shipping.phone,
    address: shipping.address ?? shipping.street ?? shipping.line1,
    barangay: shipping.barangay,
    city: shipping.city,
    province: shipping.province,
    zipCode: shipping.zipCode ?? shipping.zip_code ?? shipping.zip,
  };
}

function normalizeItems(order) {
  const rawItems = Array.isArray(order?.items)
    ? order.items
    : Array.isArray(order?.order_items)
      ? order.order_items
      : [];

  return rawItems.map((item) => ({
    ...item,
    productName: item.productName ?? item.product_name,
    qty: item.qty ?? item.quantity,
    declaredValue: item.declaredValue ?? item.declared_value ?? Number(item.unit_price ?? 0) * Number(item.quantity ?? item.qty ?? 0),
  }));
}

function fullAddress(receiver) {
  return [
    receiver.address,
    receiver.barangay,
    receiver.city,
    receiver.province,
    receiver.zipCode,
  ].filter(Boolean).join(', ');
}

function orderNumber(order) {
  return text(
    order?.order_number
      ?? order?.orderNumber
      ?? order?.orderRefNumber
      ?? order?.order_id
      ?? order?.orderId
      ?? order?.id,
    'N/A'
  ).toUpperCase();
}

export default function ShippingLabel({ order }) {
  const shipment = getPrimaryShipment(order);
  const receiver = normalizeReceiver(order);
  const items = normalizeItems(order);
  const mainBarcodeRef = useRef(null);
  const secondaryBarcodeRef = useRef(null);
  const qrRef = useRef(null);

  const orderNo = useMemo(() => orderNumber(order), [order]);
  const trackingNo = text(
    shipment?.tracking_number
      ?? order?.tracking_number
      ?? order?.trackingNumber,
    ''
  );
  const waybillNo = text(
    shipment?.waybill_number
      ?? order?.waybill_number
      ?? order?.waybillNumber
      ?? trackingNo
      ?? orderNo,
    'PENDING'
  );
  const barcodeValue = waybillNo !== 'PENDING' ? waybillNo : orderNo;

  const orderDate = order?.orderDate
    ? new Date(order.orderDate)
    : order?.created_at
      ? new Date(order.created_at)
      : new Date();

  const sendDate = orderDate.toISOString().slice(0, 10);
  const totalQty = items.reduce((sum, item) => sum + Number(item.qty ?? item.quantity ?? 0), 0);
  const codAmount = Number(order?.codAmount ?? order?.cod_amount ?? order?.total ?? 0);
  const paymentType = String(order?.paymentType ?? order?.payment_method ?? 'cod').toLowerCase();
  const isCod = paymentType === 'cod';
  const destinationCity = text(receiver.city, 'Imus');
  const destinationProvince = text(receiver.province, 'Cavite');
  const destinationRegion = 'South Luzon';
  const routeCode = text(receiver.zipCode ?? receiver.zip, '4103');

  useEffect(() => {
    if (!mainBarcodeRef.current || !secondaryBarcodeRef.current) return;
    mainBarcodeRef.current.innerHTML = '';
    secondaryBarcodeRef.current.innerHTML = '';

    try {
      JsBarcode(mainBarcodeRef.current, barcodeValue, {
        format: 'CODE128',
        displayValue: true,
        fontSize: 12,
        margin: 0,
        height: 56,
        width: 2,
        background: 'transparent',
      });
      JsBarcode(secondaryBarcodeRef.current, barcodeValue, {
        format: 'CODE128',
        displayValue: false,
        margin: 0,
        height: 42,
        width: 1.6,
        background: 'transparent',
      });
    } catch (error) {
      console.error('Barcode render failed', error);
    }
  }, [barcodeValue]);

  useEffect(() => {
    if (!qrRef.current) return;
    const statusUrl = order?.statusUrl
      ?? `${window.location.origin}/order-status/${order?.order_number ?? order?.id ?? ''}`;
    QRCode.toCanvas(qrRef.current, statusUrl, {
      width: 104,
      errorCorrectionLevel: 'M',
      margin: 0,
    }).catch((error) => {
      console.error('QR render failed', error);
    });
  }, [order?.order_number, order?.id, order?.statusUrl]);

  return (
    <div className="shipping-label-wrap">
      <div className="jt-label" aria-label="J&T Express Waybill">
        <div className="jt-top">
          <div className="jt-left-head">
            <div className="jt-logo">J&amp;T<span>EXPRESS</span></div>
            <div className="jt-order">
              <div className="jt-small">Order ID</div>
              <div>{orderNo}</div>
            </div>
          </div>
          <div className="jt-head-main">
            <div className="jt-dest-row">
              <span>{destinationCity}</span>
              <strong>{routeCode.slice(-3) || '029'}</strong>
            </div>
            <div className="jt-date">Send Date: {sendDate}</div>
            <div className="jt-big-waybill">{waybillNo}</div>
          </div>
        </div>

        <div className="jt-main-barcode" ref={mainBarcodeRef} />

        <div className="jt-party jt-buyer">
          <div className="jt-side-label">BUYER</div>
          <div className="jt-party-body">
            <div className="jt-line jt-buyer-name">
              <span>{text(receiver.name)}</span>
              <span>{text(receiver.phone, 'N/A')}</span>
            </div>
            <div className="jt-address">{text(fullAddress(receiver))}</div>
            <div className="jt-route-details">
              <div>
                <strong>{destinationCity}</strong>
                <span>{text(receiver.barangay, '-')}</span>
              </div>
              <div>
                <strong>{destinationProvince}</strong>
                <span>{destinationRegion}</span>
              </div>
              <div>
                <strong>HOME</strong>
                <span>{routeCode}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="jt-party jt-seller">
          <div className="jt-side-label">SELLER</div>
          <div className="jt-party-body">
            <div className="jt-line">
              <span>{DEFAULT_BRAND.name}</span>
              <span>{text(shipment?.tracking_number ?? trackingNo, '')}</span>
            </div>
            <div className="jt-address">{DEFAULT_BRAND.address}</div>
            <div className="jt-route-details jt-seller-route">
              <div>
                <strong>Cebu City</strong>
                <span>Cebu</span>
              </div>
              <div>
                <strong>Visayas</strong>
                <span>Philippines</span>
              </div>
              <div>
                <strong>SBD</strong>
                <span>{sendDate}</span>
                <span>1630</span>
              </div>
            </div>
          </div>
        </div>

        <div className="jt-watermark">COD</div>

        <div className="jt-scan-row">
          <div className="jt-qr-cell">
            <canvas ref={qrRef} className="jt-qr" />
          </div>
          <div className="jt-barcode-cell">
            <div className="jt-secondary-barcode" ref={secondaryBarcodeRef} />
            <div className="jt-product-row">
              <div>Product Quantity: {totalQty}</div>
              <div>COD Amount:</div>
            </div>
            <div className="jt-product-row">
              <div>Weight: 2.0 kg</div>
              <div>{isCod ? formatCurrency(codAmount, { minimumFractionDigits: 0 }) : '-'}</div>
            </div>
          </div>
        </div>

        <div className="jt-bottom">
          <div className="jt-shopee-note">
            <div className="jt-bag">S</div>
            <div>
              <strong>Thank you for shipping with J&amp;T Express!</strong>
              <span>Please include the order item and handle parcel carefully.</span>
            </div>
          </div>
          <div className="jt-attempts">
            <div className="jt-attempt-group">
              <div className="jt-attempt-title">Delivery Attempt</div>
              <div className="jt-attempt-boxes"><span>1</span><span>2</span></div>
            </div>
            <div className="jt-attempt-group">
              <div className="jt-attempt-title">Return Attempt</div>
              <div className="jt-attempt-boxes"><span>1</span><span>2</span></div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .jt-label { position: relative; width: 4in; min-height: 6in; border: 2px solid #111; background: #fff; color: #111; font-family: Arial, Helvetica, sans-serif; box-sizing: border-box; overflow: hidden; }
        .jt-label * { box-sizing: border-box; }
        .jt-top { display: grid; grid-template-columns: 1.35in 1fr; border-bottom: 2px solid #111; }
        .jt-left-head { border-right: 2px solid #111; }
        .jt-logo { height: .48in; display: flex; align-items: center; justify-content: center; color: #e30613; font-style: italic; font-weight: 900; font-size: 20px; border-bottom: 2px solid #111; letter-spacing: -.07em; }
        .jt-logo span { margin-left: 1px; font-size: 8px; letter-spacing: -.02em; }
        .jt-order { height: .43in; display: grid; place-items: center; text-align: center; font-size: 11px; line-height: 1.1; }
        .jt-small { font-size: 11px; }
        .jt-head-main { padding: 2px 5px 3px; }
        .jt-dest-row { display: flex; justify-content: space-between; align-items: start; font-size: 12px; line-height: 1; }
        .jt-dest-row strong { font-size: 30px; line-height: .9; }
        .jt-date { margin-top: 4px; font-size: 12px; }
        .jt-big-waybill { text-align: center; font-size: 31px; line-height: 1.05; font-weight: 900; letter-spacing: .01em; }
        .jt-main-barcode { height: .86in; display: grid; place-items: center; border-bottom: 2px solid #111; padding: 5px 12px 3px; }
        .jt-main-barcode svg { width: 100% !important; height: 100% !important; }
        .jt-party { display: grid; grid-template-columns: .26in 1fr; border-bottom: 2px solid #111; }
        .jt-buyer { min-height: 1.08in; }
        .jt-seller { min-height: .86in; }
        .jt-side-label { writing-mode: vertical-rl; transform: rotate(180deg); display: flex; align-items: center; justify-content: center; border-left: 1px solid #111; border-right: 2px solid #111; font-size: 14px; letter-spacing: .03em; }
        .jt-party-body { padding: 3px 6px; }
        .jt-line { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; line-height: 1.05; }
        .jt-buyer-name { font-size: 15px; }
        .jt-address { font-size: 14px; line-height: 1.04; word-break: break-word; }
        .jt-route-details { margin-top: 3px; display: grid; grid-template-columns: 1fr 1fr .56in; gap: 4px; align-items: end; }
        .jt-route-details div { display: flex; flex-direction: column; min-width: 0; }
        .jt-route-details strong { font-size: 14px; line-height: 1.05; }
        .jt-route-details span { font-size: 12px; line-height: 1.05; }
        .jt-seller .jt-address { font-size: 11px; }
        .jt-seller-route strong { font-size: 11px; }
        .jt-seller-route span { font-size: 10px; }
        .jt-watermark { position: absolute; left: 50%; top: 53%; transform: translate(-50%, -50%); font-size: 82px; line-height: 1; font-weight: 900; color: rgba(0,0,0,.18); pointer-events: none; }
        .jt-scan-row { display: grid; grid-template-columns: 1.34in 1fr; min-height: 1.06in; border-bottom: 2px solid #111; }
        .jt-qr-cell { display: grid; place-items: center; border-right: 2px solid #111; padding: 4px; }
        .jt-qr { width: 1.05in !important; height: 1.05in !important; }
        .jt-barcode-cell { display: grid; grid-template-rows: .54in auto auto; }
        .jt-secondary-barcode { border-bottom: 1px solid #111; display: grid; place-items: center; padding: 2px 8px; }
        .jt-secondary-barcode svg { width: 100% !important; height: 100% !important; }
        .jt-product-row { display: grid; grid-template-columns: 1.08fr .92fr; border-bottom: 1px solid #111; font-size: 11px; line-height: 1.1; }
        .jt-product-row:last-child { border-bottom: 0; }
        .jt-product-row div { padding: 3px 5px; }
        .jt-product-row div + div { border-left: 1px solid #111; text-align: center; }
        .jt-bottom { display: grid; grid-template-columns: 1.82in 1fr; min-height: .68in; }
        .jt-shopee-note { display: flex; gap: 6px; align-items: center; padding: 5px 6px; border-right: 2px solid #111; color: #f05a28; }
        .jt-bag { display: grid; place-items: center; width: 22px; height: 28px; background: #f05a28; color: #fff; font-weight: 900; border-radius: 3px; }
        .jt-shopee-note strong { display: block; font-size: 7px; color: #aaa; }
        .jt-shopee-note span { display: block; font-size: 7px; color: #aaa; line-height: 1.1; }
        .jt-attempts { display: grid; grid-template-columns: 1fr 1fr; }
        .jt-attempt-group + .jt-attempt-group { border-left: 2px solid #111; }
        .jt-attempt-title { height: .24in; display: grid; place-items: center; border-bottom: 1px solid #111; font-size: 11px; }
        .jt-attempt-boxes { display: grid; grid-template-columns: 1fr 1fr; height: .44in; }
        .jt-attempt-boxes span { display: grid; place-items: center; font-size: 18px; }
        .jt-attempt-boxes span + span { border-left: 2px solid #111; }
      `}</style>
    </div>
  );
}
