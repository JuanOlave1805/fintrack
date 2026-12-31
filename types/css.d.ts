// Declaraciones de módulos CSS para TypeScript.
//
// Por qué existe este archivo: `expo-env.d.ts` (que referencia `expo/types`,
// dueño de estas declaraciones) está en .gitignore y no existe en CI, lo que
// rompía `tsc --noEmit` en GitHub Actions. Los tipos son idénticos a los de
// `expo/types/global.d.ts` para que no haya conflicto cuando ambos estén
// presentes.
/* eslint-disable */

declare module '*.module.css' {
  /** **Experimental:** Import styles that can be used with `react-native-web` components, using the `style` prop. */
  export const unstable_styles: { readonly [key: string]: object };

  const classes: { readonly [key: string]: string };
  export default classes;
}

// Allow for css imports, but don't export anything
declare module '*.css';
