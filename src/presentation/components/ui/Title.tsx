import { Text, View } from "react-native";
import { globalStyles } from "../../../config/theme/Theme";
import { colors } from "../../../config/theme/index";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props {
    text: string;
    safe?: boolean;
    white?: boolean;
}

export const Title = ({ text, safe = false, white = false }: Props) => {
    const { top } = useSafeAreaInsets();
    return (
        <Text maxFontSizeMultiplier={1} adjustsFontSizeToFit style={{
            ...globalStyles.title,
            marginTop: safe ? top : 0,
            marginLeft: 15,
            color: '#fff',

        }}>{text}</Text>
    )

}

export const SubTitle = ({ text, safe = false, white = false }: Props) => {
    const { top } = useSafeAreaInsets();
    return (
        <Text style={{
            ...globalStyles.subTitle,
            marginTop: safe ? top : 30,
            marginBottom: 0,
            color: white ? 'white' : colors.onPrimary,
            alignItems: 'center',
            textAlign: 'center',
            fontFamily:'Pacifico-Regular'

        }}>

            {text}</Text>
    )



}