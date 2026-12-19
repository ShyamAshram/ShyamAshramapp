import React, { useState } from 'react';
import DropDownPicker from 'react-native-dropdown-picker';
import { PLAN_ITEMS, PlanNombre } from '../../../../constants/plans';

interface Props {
  value: PlanNombre | null;
  onChange: (plan: PlanNombre) => void;
  textStyle?: object;
}

const PlanPicker: React.FC<Props> = ({ value, onChange, textStyle }) => {
  const [open, setOpen] = useState(false);

  return (
    <DropDownPicker
      open={open}
      setOpen={setOpen}
      value={value}
      setValue={(cb: any) => {
        const next = typeof cb === 'function' ? cb(value) : cb;
        if (next) onChange(next as PlanNombre);
      }}
      items={PLAN_ITEMS}
      placeholder="Selecciona un plan"
      listMode="SCROLLVIEW"
      dropDownDirection="AUTO"
      zIndex={1000}
      zIndexInverse={3000}
      style={{ borderColor: '#5a215e', backgroundColor: '#FFF', borderWidth: 3 }}
      dropDownContainerStyle={{ backgroundColor: '#fff', position: 'absolute', zIndex: 2000, maxHeight: 600 }}
      containerStyle={{ marginBottom: open ? 320 : 20, position: 'relative', zIndex: 3000 }}
      textStyle={textStyle}
    />
  );
};

export default PlanPicker;