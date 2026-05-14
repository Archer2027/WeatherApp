declare module "@expo/vector-icons" {
  import { Component } from "react";
  import { TextProps } from "react-native";

  interface IconProps {
    name: string;
    size?: number;
    color?: string;
    style?: any;
  }

  export class Ionicons extends Component<IconProps> {}
  export class MaterialIcons extends Component<IconProps> {}
  export class MaterialCommunityIcons extends Component<IconProps> {}
  export class FontAwesome5 extends Component<IconProps> {}
  export class Feather extends Component<IconProps> {}
}
