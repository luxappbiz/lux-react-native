import React, { View, Text } from 'react-native';

interface VehicleDetailsProps {
  productData: {
    exteriorColor?: string;
    horsepower?: string;
    interiorColor?: string;
    make?: string;
    mileage?: string;
    model?: string;
    transmissionType?: string;
    year?: string;
  };
}
 
const VehicleDetails = ({ productData }: VehicleDetailsProps) => {
  console.log('productData', productData)
  if (!productData) return null;
  return (
    <View>
      {productData.make && <Text>Make: {productData.make}</Text>}
      {productData.model && <Text>Model: {productData.model}</Text>}
      {productData.year && <Text>Year: {productData.year}</Text>}
      {productData.exteriorColor && <Text>Exterior Color: {productData.exteriorColor}</Text>}
      {productData.interiorColor && <Text>Interior Color: {productData.interiorColor}</Text>}
      {productData.transmissionType && <Text>Transmission: {productData.transmissionType}</Text>}
      {productData.mileage && <Text>Mileage: {productData.mileage}</Text>}
      {productData.horsepower && <Text>Horsepower: {productData.horsepower}</Text>}
    </View>
  )
};

export default VehicleDetails;
