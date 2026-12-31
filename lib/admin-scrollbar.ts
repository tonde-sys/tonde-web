/**
 * Scrollbars custom Mote × TONDE — piste transparente, thumb discret translucide.
 * Sans toucher app/globals.css (partagé avec la landing).
 *
 * Règle critique Blink (Chrome/Edge 121+ — vérifiée en Chrome headed sous Windows) :
 * NE PAS définir `scrollbar-width` (≠ auto) NI `scrollbar-color` (≠ auto) sur le même
 * élément que `::-webkit-scrollbar` : l'une OU l'autre suffit à faire ignorer tous les
 * pseudo-éléments `::-webkit-scrollbar` par Blink (barre Windows native 15px grise).
 * Pour Firefox uniquement, `scrollbar-color` est scopé dans `@supports (-moz-appearance:none)`.
 */
export const SCROLLBAR_DARK =
  '[&::-webkit-scrollbar]:h-[5px] [&::-webkit-scrollbar]:w-[5px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-[3px] [&::-webkit-scrollbar-thumb]:bg-white/30 [&::-webkit-scrollbar-thumb:hover]:bg-white/50 [&::-webkit-scrollbar-corner]:bg-transparent supports-[-moz-appearance:none]:[scrollbar-color:rgba(255,255,255,0.30)_transparent]';

export const SCROLLBAR_LIGHT =
  '[&::-webkit-scrollbar]:h-[6px] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-[3px] [&::-webkit-scrollbar-thumb]:bg-[#64708A]/25 [&::-webkit-scrollbar-thumb:hover]:bg-[#64708A]/40 [&::-webkit-scrollbar-corner]:bg-transparent supports-[-moz-appearance:none]:[scrollbar-color:rgba(100,112,138,0.25)_transparent]';
