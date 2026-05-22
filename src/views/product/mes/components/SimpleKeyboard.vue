<template>
  <div :class="keyboardClass" />
</template>

<script>
import Keyboard from 'simple-keyboard'
import 'simple-keyboard/build/css/index.css'

export default {
  name: 'SimpleKeyboard',
  props: {
    keyboardClass: {
      default: 'simple-keyboard',
      type: String
    },
    keyBoardValue: {
      type: String
    }
  },
  data: () => ({
    keyboard: null
  }),
  watch: {
    keyBoardValue(input) {
      this.keyboard.setInput(this.keyBoardValue)
    }
  },
  mounted() {
    this.keyboard = new Keyboard(this.keyboardClass, {
      onChange: this.onChange,
      onKeyPress: this.onKeyPress
    })
    this.setKeyboard()
  },
  methods: {
    onChange(input) {
      this.$emit('onChange', input)
    },
    onKeyPress(button) {
      this.$emit('onKeyPress', button)
    },
    setKeyboard() {
      this.keyboard.setOptions({
        layoutName: 'default',
        theme: 'hg-theme-default hg-layout-default myTheme',
        layout: {
          default: ['1 2 3', '4 5 6', '7 8 9', '{bksp} 0 . {enter}']
        },
        display: {
          '{bksp}': '删除',
          '{enter}': '确认'
        }
      })
      this.keyboard.setInput(this.keyBoardValue)
    }
  }
}
</script>
<style lang="scss">
.simple-keyboard {
  padding: 10px;
  font-size: 32px;
  box-shadow: 0 4px 0 #b2b2b2, 0 7px 16px rgba(0, 0, 0, 0.6);
  .hg-rows {
    .hg-row {
      .hg-button {
        padding: 30px 25px;
      }
    }
  }
}
</style>
