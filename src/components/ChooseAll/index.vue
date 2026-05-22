<template>
  <!-- 通用选择框  传请求接口-->
  <div class="choose-people">
    <div class="main" v-loading="loading">
      <div class="people-tree">
        <div class="search">
          <el-input
            v-model="searchMsg"
            style="width: 75%"
            prefix-icon="el-icon-search"
            placeholder="搜索成员"
          />
        </div>
        <div class="tree-body">
          <el-tree
            ref="treeData"
            :data="treeData"
            :props="props"
            default-expand-all
            show-checkbox
            node-key="id"
            highlight-current
            check-strictly
            :filter-node-method="filterPeople"
            @check-change="handleCheckChange"
          />
        </div>
      </div>
      <div class="people-selected">
        <div class="selected-top">
          <div class="select-num">
            <div class="label">已选</div>
            <div class="num">（{{ selectedData.length }}）</div>
          </div>
          <el-button plain type="danger" size="mini" @click="handleEmpty"
            >清空
          </el-button>
        </div>
        <div class="selected-body">
          <div
            v-for="item in selectedData"
            :key="item.id"
            class="selected-item"
          >
            <div class="name">{{ item.name }}</div>
            <el-button size="mini" @click="del(item)">删除 </el-button>
          </div>
        </div>
      </div>
    </div>
    <div class="bottom-btns">
      <el-button @click="$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </div>
</template>

<script>
import bus from "@/utils/bus";
import { initData } from "@/api/data";
export default {
  name: "ChoosePeople",
  props: {
    // 本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    fieldName: {
      // 字段名称
      type: String,
      default: "",
    },
    multiple: {
      // 是否多选
      type: Boolean,
      default: false,
    },
    //第一层是否能勾选
    noChecked: {
      type: Boolean,
      default: false
    },
    methodName: {
      // 不同页面调用触发的函数名
      type: String,
      required: true,
    },
    //已选中回显
    activeData: {
      type: Array,
      default() {
        return [];
      },
    },
    //数据查询接口   所有接口务必有name以及id
    requestUrl: {
      type: String,
      default: null,
    },
    //查询参数
    query: {
      type:Object,
      default(){
        return {}
      }
    }
  },
  data() {
    return {
      loading: false,
      searchMsg: "",
      props: {
        label: "name",
        children: "children",
        disabled: "disabled",
      },
      selectedData: [],
      treeData: [],
    };
  },
  watch: {
    searchMsg(val) {
      this.$refs.treeData.filter(val);
    },
  },
  created() {
    this.getTreeData();
  },
  methods: {
    //   获取树数据
    async getTreeData() {
      if (this.requestUrl) {
        this.loading = true;
        const res = await initData(this.requestUrl,this.query);
        if (res.success) {
          function fn(data) {
            if (data.children) {
              const arr = data.children.filter(item => item.type === 1)
              data.children.forEach(item => { item.disabled = true })
              arr.forEach(item => { item.disabled = false })
              data.children.forEach(item => { if (item.children) fn(item) })
            }
          }
          res.data.content.forEach(item=>{
            item.id = item.id || item.key || item.value || null
            item.name = item.name || item.label || item.username || null
            if(this.noChecked){
              item.disabled = true
              fn(item)
            }
            
          })
          this.treeData = res.data.content;
          //有选中id  回显勾选
          if (this.activeData.length > 0) {
            this.$nextTick(() => {
              this.$refs.treeData.setCheckedKeys(this.activeData);
            });
          }
          this.loading = false;
        } else {
          this.loading = false;
        }
      }
    },
    //   勾选
    handleCheckChange(val) {
      this.selectedData = this.$refs.treeData.getCheckedNodes();
    },
    // 搜索
    filterPeople(value, data) {
      if (!value) return true;
      return data.name.indexOf(value) !== -1;
    },
    // 清空
    handleEmpty() {
      this.$refs.treeData.setCheckedKeys([]);
    },
    del(item) {
      this.selectedData = this.selectedData.filter((it) => it.id !== item.id);
      this.$refs.treeData.setCheckedKeys([
        ...this.selectedData.map((item) => item.id),
      ]);
    },
    submit() {
      if (this.selectedData.length === 0) {
        return this.$message.warning("请选择数据");
      }
      if (!this.multiple && this.selectedData.length > 1) {
        return this.$message.error("此处只能单选");
      }
      bus.$emit(this.methodName, {
        fieldName: this.fieldName,
        data: this.selectedData,
      });
      this.$layer.close(this.layerid);
    },
  },
};
</script>

<style lang='scss' scoped>
.choose-people {
  width: 100%;
  height: 100%;
  color: #7f7f7f;
  .main {
    height: calc(100% - 63px);
    display: flex;
    padding: 12px 25px;
    border-top: 1px solid #ececec;
    .people-tree,
    .people-selected {
      border: 1px solid #ececec;
      flex: 1;
      flex-shrink: 0;
    }
    .people-tree {
      padding: 10px;
      max-width: 350px;
      .search {
        margin-bottom: 10px;
      }
      .tree-body {
        height: calc(100% - 40px);
        overflow-y: scroll;
        .el-tree {
          ::v-deep .is-disabled {
            display: none !important;
          }
        }
      }
    }
    .people-selected {
      .selected-top {
        padding: 11px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid #ececec;
        .select-num {
          display: flex;
          align-items: center;
        }
      }
      .selected-body {
        height: calc(100% - 51px);
        overflow-y: scroll;
        .selected-item {
          padding: 10px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #ececec;
        }
      }
    }
  }
  .bottom-btns {
    padding: 15px 20px;
    border-top: 1px solid #ececec;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
