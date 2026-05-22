<template>
  <div class="my-tree" :style="customStyle">
    <div class="value-label" :class="{ 'bottom-radius': isInputFocus }">
      <input
        v-model="label"
        class="label-input"
        type="text"
        :placeholder="placeholder"
        @focus="inputFocus"
      >
      <span
        v-show="label"
        class="close-icon"
        @click.stop="delLabel"
      ><i class="el-icon-close" /></span>
      <span
        v-show="!caret"
        class="input-caret-bottom"
        @click="toggleCaret"
      ><i class="el-icon-caret-bottom" /></span>
      <span
        v-show="caret"
        class="input-caret-top"
        @click="toggleCaret"
      ><i class="el-icon-caret-top" /></span>
    </div>
    <div v-show="isInputFocus" class="tree-block">
      <el-tree
        v-model="model"
        :data="dataArr"
        :props="defaultProps"
        @node-click="nodeClick"
      />
    </div>
  </div>
</template>

<script>
export default {
  name: 'Mytree',
  props: {
    value: {
      type: null
    },
    dataArr: {
      type: Array,
      default() {
        return []
      }
    },
    defaultProps: {
      type: Object,
      default() {
        return {
          children: 'children',
          label: 'label'
        }
      }
    },
    customStyle: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: '请选择'
    }
  },
  data() {
    return {
      label: '',
      labelCopy: '',
      isInputFocus: false,
      caret: false
    }
  },
  computed: {
    model: {
      get() {
        return this.value
      },
      set(val) {
        this.label = this.filterLabel(this.dataArr, val)
        this.$emit('input', val)
      }
    }
  },
  mounted() {
    // 判断点击的元素的路径中是否包含根盒子 不包含就作失焦处理
    window.addEventListener('click', e => {
      e.path.some(item => item.className === 'my-tree') &&
      e.path.some(item => item.className === 'el-dialog__wrapper')
        ? ''
        : this.inputBlur()
    })
  },
  methods: {
    // 通过id筛选label
    filterLabel(data, id) {
      let label = ''
      for (let i = 0; i < data.length; i++) {
        if (data[i].id === id) {
          label += data[i][this.defaultProps.label]
        } else {
          if (data[i].children && data[i].children.length > 0) {
            label += this.filterLabel(data[i].children, id)
          }
        }
      }
      return label
    },
    // 通过label筛选id
    filterId(data, name) {
      let dataId = ''
      for (let i = 0; i < data.length; i++) {
        if (data[i][this.defaultProps.label] === name) {
          dataId += data[i].id
        } else {
          if (data[i].children && data[i].children.length > 0) {
            dataId += this.filterId(data[i].children, name)
          }
        }
      }
      return dataId
    },
    nodeClick(val) {
      this.model = val.id
      this.label = this.labelCopy = this.filterLabel(this.dataArr, val.id)
      this.isInputFocus = false
      this.caret = false
      this.$nextTick(() => {
        this.$parent.clearValidate('processTypeId')
      })
    },
    inputFocus() {
      this.isInputFocus = true
      this.caret = true
    },
    inputBlur(e) {
      this.caret = false
      this.isInputFocus = false
      const res = this.filterId(this.dataArr, this.label)
      res ? (this.model = res) : (this.label = this.labelCopy)
    },
    // 删除label
    delLabel() {
      this.model = ''
      this.label = ''
      this.labelCopy = ''
    },
    // 切换上下箭头
    toggleCaret() {
      this.caret = !this.caret
      this.isInputFocus = !this.isInputFocus
    }
  }
}
</script>

<style lang="scss" scoped>
.my-tree {
  position: relative;
  .value-label {
    position: relative;
    border: 1px solid #ccc;
    border-radius: 5px;
    width: 200px;
    height: 30px;
    padding: 0 20px 2px 10px;
    &.bottom-radius {
      border-bottom-left-radius: 0;
      border-bottom-right-radius: 0;
    }
    .label-input {
      border: none;
      &:focus {
        outline: none;
        box-shadow: inset 0 0 0 1000px #ffffff !important;
      }
    }
    .close-icon {
      position: absolute;
      right: 27px;
      top: 0;
      font-size: 10px;
      &:hover {
        color: red;
      }
    }
    .input-caret-bottom {
      position: absolute;
      top: 0;
      right: 7px;
      color: #ccc;
      &:hover {
        color: black;
      }
    }

    .input-caret-top {
      position: absolute;
      top: 0;
      right: 7px;
      color: #ccc;
      &:hover {
        color: black;
      }
    }
  }
  .tree-block {
    position: absolute;
    left: 0;
    bottom: 0;
    z-index: 10000;
    transform: translateY(100%);
    width: 100%;
    height: 200px;
    padding-bottom: 3px;
    border: 1px solid #ccc;
    border-top: 0;
    border-radius: 5px;
    border-top-left-radius: 0;
    border-top-right-radius: 0;
    overflow: scroll;
    overflow-x: visible;
    background-color: #fff;
  }
}
</style>
